// content scripts can't be es modules, so this loads the real one as a module:
import(chrome.runtime.getURL("src/content/main.js"));
