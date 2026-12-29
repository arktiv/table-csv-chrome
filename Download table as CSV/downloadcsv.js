(()=> {
	"use strict";
	function removeHiddenContent(element, copy){
		// Only the live table has computed styles. Keep empty cells for alignment.
		const style = getComputedStyle(element);
		if(style.display === "none" || style.opacity === "0" || style.contentVisibility === "hidden"){
			if(element.matches("table, th, td")) copy.replaceChildren();
			else copy.remove();
			return false;
		}
		// Children can override an inherited visibility: hidden.
		let visible = style.visibility === "visible";
		if(!visible){
			if(element.matches("img, input, textarea")){
				copy.remove();
				return false;
			}
			for(const child of Array.from(copy.childNodes)){
				if(child.nodeType === Node.TEXT_NODE) child.remove();
			}
		}
		// Walk backwards so removals don't change the remaining child indices.
		for(let i = element.children.length - 1; i >= 0; i--){
			if(removeHiddenContent(element.children[i], copy.children[i])) visible = true;
		}
		if(!visible && element.matches("tr")) copy.remove();
		return visible;
	}

	function startDownload(){
		if(document.getSelection().focusNode == null)return;
		let clickedEl = document.getSelection().focusNode.parentElement;
		const original = clickedEl.closest("table");
		if(original === null){
			alert("No HTML table was found");
			return;
		}
		const table = original.cloneNode(true);
		// A rowSpan still counts hidden rows, even though we skip them in the CSV.
		const rows = Array.from(table.rows);
		removeHiddenContent(original, table);
		let csv = [];
		let delimiter = ",";
		let extension = ".csv";
		chrome.storage.local.get(["delimiter", "encoding"], (result)=> {
			switch(result["delimiter"]){
				case "semicolon":
					delimiter = ";";
					break;
				case "pipe":
					delimiter = "|";
					break;
				case "tab":
					delimiter = "\t";
					extension = ".tsv";
					break;
				default: 
					delimiter = ",";
			}	
			for (let i = 0; i < rows.length; i++) {
				if(!table.contains(rows[i])) continue;
				let row = [], cols = rows[i].querySelectorAll("td, th");	
				for (let j = 0; j < cols.length; j++) {
					let columnItem = cols[j].innerText.replace(/"/g, "\"\""); //as per rfc4180
					columnItem = columnItem.replace(/(\r\n\t|\n|\r\t)/gm," ").trim(); //New lines are nothing but trouble										
					cols[j].querySelectorAll("img").forEach((ele)=>{ columnItem = columnItem + (columnItem.length > 0 ? " " : "") + ele.src; });
					cols[j].querySelectorAll("input, textarea").forEach((ele)=>{ columnItem = columnItem + (columnItem.length > 0 ? " " : "") + ele.value + " (i)"; });
					row.push("\"" + columnItem + "\"");
					for(let a = 1; a < cols[j].colSpan; a++){
						row.push("\"\""); //keep alignment by adding empty cells for colSpan
					}
					for(let a = 1; a < cols[j].rowSpan; a++){
						rows[i+a].insertBefore(document.createElement("td"), rows[i+a].children[j]); //keep alignment by adding empty cells for rowSpan
					}
				}
				csv.push(row.join(delimiter));  				
			}  
			let downloadLink = document.createElement("a");
			let fileName = prompt("File name: ", (table.id || table.id.length > 0) ? table.id : "table");
			if(fileName == null) return;			
			downloadLink.download = fileName != "" ? fileName + extension : "table" + extension;
			let dataBlob = (result["encoding"] == "utf") ? new Blob([csv.join("\r\n")], {type: "text/csv"}) : new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csv.join("\r\n")], {type: "text/csv;charset=utf-8"});
			downloadLink.href = window.URL.createObjectURL(dataBlob);
			downloadLink.style.display = "none";
			document.body.appendChild(downloadLink);
			downloadLink.click();	
		});	
	}
	
	if(window.hasOwnProperty("dltcsvRightClick") && dltcsvRightClick){
		dltcsvRightClick = false;
		startDownload();
	}else{
		let originalCursor = document.body.style.cursor;
		document.addEventListener("click", (event)=>{ 
			document.body.style.cursor = originalCursor; 
			startDownload(); }, {once:true}, true);
		document.body.style.cursor = "crosshair";		
	}
})();
