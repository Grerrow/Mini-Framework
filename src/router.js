/* Routing System (client-side SPA routing with history API)
    allows navigation between different "pages" without page reload
    supports dynamic routes with parameters (e.g., /todos/:id)
    check notes at the bottom of the page to see how it works with examples
*/

// ROUTING SYSTEM =====================================================================================================

// createRouter() creates a client-side (frontend) router -----------------------------------------
/**
 * @param {Object} routes - object mapping paths to handler functions
 * @returns {Object} router object with navigate, getCurrentRoute and destroy methods
 * @example
 * const router = createRouter({
 *   '/': () => renderHome(),
 *   '/about': () => renderAbout(),
 *   '/todos/:id': (params) => renderTodo(params.id)
 * })
 */

function createRouter(routes = {}) {
  let currentRoute = window.location.pathname // current url path

  // ROUTE MATCHING -------------------------------------------------------------------------------
  function matchRoute(path) { 
    for (const [pattern, handler] of Object.entries(routes)) {
      const regex = routeToRegex(pattern)
      const match = path.match(regex)
      
      if (match) {
        const paramNames = getParamNames(pattern);
        const params = {}
        
        paramNames.forEach((name, index) => {
          params[name] = match[index + 1]
        })
        
        return { handler, params }
      }
    }
    return null
  }
  
  // helper functions for matchRoute()
  // 1. convert route pattern to regex:
  function routeToRegex(route) {
    const paramRegex = route.replace(/:[^\s/]+/g, '([^/]+)')
    return new RegExp(`^${paramRegex}$`)
    // example: "/todos/:id" -> /^\/todos\/([^/]+)$/
  }
  
  // 2. extract parameter names from route pattern:
  function getParamNames(route) {
    const matches = route.match(/:[^\s/]+/g)
    return matches ? matches.map(m => m.slice(1)) : []
    // example: "/todos/:id" -> "id"
  }

  
  // ROUTER METHODS -------------------------------------------------------------------------------

  /**
   * navigate to a new route programmatically
   * @param {string} path - The path to navigate to (e.g., '/about', '/todos/123')
   */
  function navigate(path) {
    if (path === currentRoute) return
    
    currentRoute = path
    
    // update browser URL without reload to the new path given as argument in navigate()
    window.history.pushState({}, '', path)
    
    // match and execute the route handler
    const matched = matchRoute(path)
    if (matched) {
      matched.handler(matched.params)
    } else {
      console.warn(`No route found for: ${path}`)
    }
  }
  
  /**
   * get the current route path
   * @returns {string} current route path
   */
  function getCurrentRoute() {
    return currentRoute
  }
  
  /**
   * clean up event handler for back/forward buttons (call when destroying router)
   */
  function destroy() {
    window.onpopstate = null
  }
  // local variables (routes, currentRoute, etc): they are automatically cleaned up by the JavaScript garbage collector
  // global event handlers (window.onpopstate): they are NOT automatically cleaned up - we must remove them manually
  
  
  // EVENT HANDLING & SETUP -----------------------------------------------------------------------
  
  // helper function to handle browser back/forward buttons
  function handlePopState() {
    currentRoute = window.location.pathname
    
    const matched = matchRoute(currentRoute)
    if (matched) {
      matched.handler(matched.params)
    }
  }
  
  // listen to browser back/forward (using on-property assignment, not addEventListener)
  window.onpopstate = handlePopState
  
  // handle initial route on page load
  const initialMatch = matchRoute(currentRoute)
  if (initialMatch) {
    initialMatch.handler(initialMatch.params)
  }
  
  return { navigate, getCurrentRoute, destroy }
}

export { createRouter }


/* NOTES ==============================================================================================================

- matchRoute():
  helper function to match route patterns based on "routes" object argument we provide when we call createRouter()
  it returns the matched handler and extracted params (if any)
  example:
    Input url: '/todos/123'
    Output: { handler: renderTodo, params: { id: '123' } }

  whats happening:
    loops through ALL route patterns in routes object (argument to createRouter()):
      1. converts pattern to regex using routeToRegex(): 
        input url: /todos/:id 
        output regex: /^\/todos\/([^/]+)$/
      2. tests if input url matches the regex using match():
        if match found, extracts param names using getParamNames():
        input url: /todos/:id
        output array: ['id']
      3. builds params object from matched groups
      4. returns handler function and params

- in navigate() what happens in "matched.handler(matched.params)":
    user defines routes when creating the router:
      const router = createRouter({
        '/': () => renderHome(),
        '/about': () => renderAbout(),
        '/todos/:id': (params) => renderTodo(params.id)
      })

    user navigates to a route:
      router.navigate('/todos/123')

    inside navigate():
      const matched = matchRoute('/todos/123')
        matched = { 
          handler: (params) => renderTodo(params.id)
          params: { id: '123' }
        }

    matched.handler(matched.params):
      ((params) => renderTodo(params.id))({ id: '123' })
      which actually is:
        renderTodo('123')

- simple complete example of how it will be used in an app:
    <!DOCTYPE html>
    <html>
    <body>
      <div id="app"></div>
      
      <script type="module">
        import { h, render, createRouter } from './src/framework.js';
        

        // ===== 1. CREATING VIEWS (JavaScript functions) =====
        function renderHome() {
          const view = h('div', {}, [
            h('h1', {}, ['Home']),
            h('button', {
              onclick: () => router.navigate('/about')
            }, ['Go to About'])
          ])
          render(view, document.getElementById('app'))
        }
        
        function renderAbout() {
          const view = h('div', {}, [
            h('h1', {}, ['About']),
            h('button', {
              onclick: () => router.navigate('/')
            }, ['Back'])
          ]);
          render(view, document.getElementById('app'));
        }
        
        function renderTodoDetail(params) {
          const view = h('div', {}, [
            h('h1', {}, [`Todo Item ${params.id}`]),
            h('p', {}, [`Viewing todo #${params.id}`]),
            h('button', {
              onclick: () => router.navigate('/')
            }, ['Back to Home'])
          ]);
          render(view, document.getElementById('app'))
        }
        

        // ===== 2. CREATING ROUTER (URL → handler mapping) =====
        const router = createRouter({
          '/': () => renderHome(),
          '/about': () => renderAbout(),
          '/todos/:id': (params) => renderTodoDetail(params)
        })

      </script>
    </body>
    </html>

*/