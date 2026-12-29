# table-csv-chrome
Chrome extension that allows HTML tables to be downloaded as CSVs 
(Now on firefox too! Link: https://github.com/arktiv/table-csv-firefox)

https://chrome.google.com/webstore/detail/download-table-as-csv/jgeonblahchgiadgojdjilffklaihalj

https://addons.mozilla.org/en-US/firefox/addon/download-table-as-csv/

Exports skip hidden rows and leave hidden cells empty to preserve column alignment. Text, images and form fields hidden with `display: none`, `visibility: hidden`, `visibility: collapse`, `opacity: 0` or `content-visibility: hidden` are excluded.

To check this behavior, open [tests/visibility.html](tests/visibility.html) in Chrome. The page captures a sample export and displays `PASS` if the CSV matches and the original table is unchanged.
