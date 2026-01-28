# Mini JavaScript Framework Documentation

## Overview

This framework is a minimal, custom JavaScript library for building modular, reactive web applications without using any high-level frameworks like React, Angular, or Vue. It provides a simple virtual DOM, state management, and routing system, allowing you to create, update, and manage UI components efficiently.

### Features
- **Virtual DOM rendering**: Efficiently updates the UI when state changes.
- **Modular render functions**: Compose your UI from small, reusable functions.
- **State management**: Centralized state with automatic re-rendering on changes.
- **Event handling**: Easily attach events to elements.
- **Attribute and property management**: Add any HTML attributes or properties to elements.
- **Element nesting**: Build complex UIs by nesting elements and components.
- **Simple routing**: SPA navigation with path-based routing.

---

## Getting Started

### Creating an Element
To create an element, use the `h` function:

```js
const el = h('div', { class: 'my-div' }, ['Hello world']);
```
- First argument: tag name (e.g., 'div', 'button').
- Second argument: attributes/properties (object).
- Third argument: children (array of strings or other elements).

### Adding Attributes to an Element
You can add any HTML attribute or property in the second argument:

```js
const input = h('input', { type: 'text', placeholder: 'Type here', id: 'my-input' });
```

### Creating an Event
Add event handlers as properties (e.g., `onclick`, `onkeydown`):

```js
const button = h('button', {
  onclick: () => alert('Clicked!'),
  class: 'my-btn'
}, ['Click me']);
```

### Nesting Elements
Children can be other elements, allowing you to nest arbitrarily:

```js
const nested = h('div', { class: 'outer' }, [
  h('h2', {}, ['Title']),
  h('button', { onclick: doSomething }, ['Action']),
  h('div', { class: 'inner' }, [
    h('span', {}, ['Nested text'])
  ])
]);
```

---

## How the Framework Works

- **Virtual DOM**: The `h` function creates virtual DOM nodes. The `render` function takes a virtual DOM tree and updates the real DOM efficiently.
- **State Management**: Use `createStore(initialState)` to create a central state. Call `store.setState(newState)` to update, and subscribe with `store.subscribe(fn)` to re-render on changes.
- **Routing**: Use `createRouter(routes)` to define SPA routes and navigation.
- **Events**: Event handlers are passed as properties and attached directly to DOM elements.
- **Attributes**: Any property in the attributes object is set on the element, including custom data attributes, classes, ids, etc.
- **Nesting**: Children arrays allow you to build complex, deeply nested UIs.

### Example: Complete Component
```js
function renderApp() {
  return h('div', { class: 'app' }, [
    h('h1', {}, ['My App']),
    h('button', { onclick: () => alert('Hello!') }, ['Say Hi'])
  ]);
}
render(renderApp(), document.getElementById('root'));
```

---

## Why Things Work This Way

- **Simplicity**: The API is minimal and familiar to anyone who knows HTML/JS.
- **Performance**: Virtual DOM diffing minimizes DOM updates for fast UI.
- **Modularity**: Render functions and state management encourage clean, maintainable code.
- **Flexibility**: You can use any HTML tag, attribute, or event, and nest elements as needed.
- **No dependencies**: The framework is standalone and does not rely on any external libraries.

---

## Quick Reference
- `h(tag, attrs, children)`: Create a virtual DOM node.
- `render(vdom, mountPoint)`: Render the virtual DOM to the real DOM.
- `createStore(initialState)`: Create a state store.
- `store.setState(newState)`: Update state and re-render.
- `store.subscribe(fn)`: Subscribe to state changes.
- `createRouter(routes)`: Define SPA routes.

---

## Further Reading
- See the example TodoMVC app for a full-featured usage demonstration.
- Explore the source code for more advanced patterns and customization.

---

*After reading this documentation, you should be able to use the framework to build modular, reactive web apps without guessing or external dependencies.*
