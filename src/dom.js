// DOM Abstraction Layer (Templating + Declarative DOM approach)
// Event Handling


// TEMPLATING =========================================================================================================

// h() (JShyperscript function) creates a JS object which will serve as a blueprint for the actual DOM element --------
// JSDoc for h():
/**
@param {string} tag - HTML tag name (e.g., 'div', 'button')
@param {Object} attrs - HTML attributes (e.g., { class: 'container', id: 'main' })
@param {Array|string} children - child elements or text content
@returns {Object} - virtual element object
@example
h('div', { class: 'container' }, [
  h('h1', {}, 'Hello'),
  h('p', { id: 'text' }, 'World')
])
*/

function h(tag, attrs = {}, children = []) {
  // children should always be arrays:
  if (!Array.isArray(children)) {
    children = [children]
  }

  return {
    tag,
    attrs,
    children
  }
}

// DECLARATIVE DOM ====================================================================================================

// render() renders the JS object created with h() to actual DOM element ----------------------------------------------
// JSDoc for render():
/**
 * @param {Object} vnode - virtual element object (created with h())
 * @param {HTMLElement} container - DOM element to mount to
 * @example
 * const app = h('div', { class: 'app' }, [
 *   h('h1', {}, 'My App')
 * ]);
 * render(app, document.body);
 */

function render(vnode, container) {
  container.innerHTML = ''

  if (Array.isArray(vnode)) {
    vnode.forEach(child => {
      const domNode = createDOMNode(child)
      if (domNode) container.appendChild(domNode)
    })
  } else {
    const domNode = createDOMNode(vnode)
    if (domNode) container.appendChild(domNode)
  }
}

// createDOMNode(): helper function to convert vnode to actual DOM node -----------------------------------------------
// JSDoc for createDOMNode():
/**
 * @private - means it's for internal use only (for framework developers)
 * @param {Object|string} vnode - virtual element or text
 * @returns {Node} - actual DOM node
 */

function createDOMNode(vnode) {
  if (typeof vnode === 'string') {
    return document.createTextNode(vnode)
  }

  // Check for null/undefined or missing tag
  if (!vnode || !vnode.tag) {
    return null
  }

  const element = document.createElement(vnode.tag);

  // set attributes and event handlers
  Object.entries(vnode.attrs).forEach(([key, value]) => {
    if (key.startsWith('on')) {
      const eventName = key.toLowerCase() // 'onclick', 'onchange', etc.
      element[eventName] = value
    } else if (key === 'class') {
      element.className = value
    } else if (key === 'id') {
      element.id = value
    } else {
      element.setAttribute(key, value)
    }
  })

  // append children
  if (vnode.children && vnode.children.length > 0) {
    vnode.children.forEach(child => {
      const childNode = createDOMNode(child)
      if (childNode) {
        element.appendChild(childNode)
      }
    })
  }

  return element
}

export { h, render, createDOMNode }


/* NOTES ==============================================================================================================

CHILDREN EXAMPLES (for h() function): -------------------------------------------------------------

    1: Text children
        h('div', {}, 'Hello World')
        Result:
            <div>Hello World</div>
 
    2: Multiple children (nested elements)
        h('ul', {}, [
          h('li', {}, 'Item 1'),
          h('li', {}, 'Item 2'),
          h('li', {}, 'Item 3')
        ])
        Result:
            <ul>
                <li>Item 1</li>
                <li>Item 2</li>
                <li>Item 3</li>
            </ul>
 
    3: Mixed children (text + elements)
        h('div', {}, [
          'Some text',
          h('strong', {}, 'Bold text'),
          'More text'
        ])
        Result:
            <div>
                Some text
                <strong>Bold text</strong>
                More text
            </div>
 
    4: No children (self-closing tags)
        h('input', { type: 'text' }, [])
        Result:
            <input type="text" />


CONTAINER EXAMPLES (for render() function): -------------------------------------------------------

    1. the whole body of the html document:
        render(app, document.body);

    2. a simple div with id="app"
        render(app, document.getElementById('app'));

    3. a section
        render(app, document.querySelector('section')); 

    4. any element
        const myElement = document.querySelector('.my-container');
        render(app, myElement);
        

EVENT HANDLING EXAMPLES (for createDOMNode() function): -------------------------------------------

    the user, while using this framework, will define custom functions and pass them as event attributes
    the framework's job is to connect these functions to DOM events using on-property assignment
    (element.onclick = handler) bc we cannot use addEventListener() (exercise requirement)
    (these functions are simplified examples without the real code logic inside them)

    1: Button click event
        - user defines the function:
          function handleClick() {
            console.log('Button clicked!')
            alert('Hello!')
          }

        - user passes it to the framework:
          const button = h('button', { onclick: handleClick }, 'Click Me');
          render(button, document.body)

        - result:
          <button>Click Me</button>  // with click handler attached

    2: Input change event
        - user defines the function:
        function handleInput(event) {
            console.log('User typed:', event.target.value)
        }
        
        - user passes it to the framework:
        const input = h('input', { type: 'text', oninput: handleInput }, '');
        render(input, document.body)

        - result:
        <input type="text" />  // logs every keystroke

    3: Form submit event
        - user defines the function:
        function handleSubmit(event) {
            event.preventDefault()
            console.log('Form submitted!')
        }

        - user passes it to the framework:
        const form = h('form', { onsubmit: handleSubmit }, [
            h('input', { type: 'text', name: 'username' }, ''),
            h('button', { type: 'submit' }, 'Submit')
        ]);
        render(form, document.body)

        - result:
        <form>
            <input type="text" name="username" />
            <button type="submit">Submit</button>
        </form>

    4: Multiple events on same element
        - user defines the functions:
        function handleFocus() {
            console.log('Input focused');
        }

        function handleBlur() {
            console.log('Input lost focus');
        }

        - user passes them to the framework:
        const input = h('input', { 
            type: 'text',
            onfocus: handleFocus,
            onblur: handleBlur
        }, '')

        - result:
        <input type="text" />  // logs on focus and blur

    *** how RECURSION for adding children works:
      in example 1. the vnode used is:
        {
          tag: 'button',
          attrs: { onclick: handleClick },
          children: ['Click Me']  // ← Array με 1 string
        }
      - first check:
        if vnode.children.length > 0 → true (we have 1 child: "Click Me")
      - iterate over children array:
        vnode.children.forEach(child => {  // vnode.children = ['Click Me'], so child = 'Click Me' (string)
          const childNode = createDOMNode('Click Me')  // createDOMNode is called recursively with string 'Click Me' as argument
        })
      - inside createDOMNode():
        if (typeof vnode === 'string') → true
        return document.createTextNode('Click Me')  // new text node is created and returned
      - end of recursion for this child:
        element.appendChild(childNode) → <button>Click Me</button> // text node appended to the button element

    *** the EVENT OBJECT is automatically passed by the browser:
      when using on-property event handlers (element.onclick = handler), the browser automatically
      calls the function with an event object as the first argument
      we don't create or pass this object, it's built-in browser behavior
      the user can access it (e.g., event.target.value) or ignore it

*/