// Mini Framework - Main Entry Point
// This file imports all framework modules and exports them as a single package

import { h, render } from './dom.js'
import { createStore } from './state.js'
import { createRouter } from './router.js'


//  EXPORTS ===========================================================================================================
//  this allows the framework to work in two different environments:
//    Node.js/Module systems: export via module.exports so other files can import with require() or import
//    Browser: attach to window. Framework global object so it can be used directly in <script> tags

export { h, render, createStore, createRouter }

if (typeof window !== 'undefined') {
  window.Framework = { h, render, createStore, createRouter }
} 


/* NOTES ==============================================================================================================

  window: global object in browsers representing the browser window
    window.document -> the DOM
    window.console -> the console
    window.fetch -> the fetch function
    window.location -> URL info ...

  use examples:
    In Node.js or module systems:
      import { h, render, createStore, createRouter } from './framework.js'
      
    In browser via <script> tag:
      <script type="module" src="framework.js"></script>
      <script type="module">
        import { h } from './framework.js'; (ES6 modules work)
        or
        console.log(Framework.h) (Global object work)
      </script>
*/







