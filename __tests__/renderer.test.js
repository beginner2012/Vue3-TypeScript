import { describe, it, expect, vi, beforeEach } from 'vitest'
import { h, mount, patch } from '../chapter19/learn_vuesource/04_Mini-Vue3/renderer.js'

describe('h (create vnode)', () => {
  it('should create a vnode with tag, props, and children', () => {
    const vnode = h('div', { id: 'app' }, 'hello')
    expect(vnode).toEqual({ tag: 'div', props: { id: 'app' }, children: 'hello' })
  })

  it('should create a vnode with no props', () => {
    const vnode = h('span', null, 'text')
    expect(vnode).toEqual({ tag: 'span', props: null, children: 'text' })
  })

  it('should create a vnode with array children', () => {
    const child1 = h('li', null, 'item 1')
    const child2 = h('li', null, 'item 2')
    const vnode = h('ul', null, [child1, child2])
    expect(vnode.tag).toBe('ul')
    expect(vnode.children).toHaveLength(2)
    expect(vnode.children[0].tag).toBe('li')
  })

  it('should create a vnode with no children', () => {
    const vnode = h('br', null, undefined)
    expect(vnode).toEqual({ tag: 'br', props: null, children: undefined })
  })
})

describe('mount', () => {
  let container

  beforeEach(() => {
    container = document.createElement('div')
  })

  it('should mount a simple text element', () => {
    const vnode = h('p', null, 'Hello World')
    mount(vnode, container)

    expect(container.innerHTML).toBe('<p>Hello World</p>')
    expect(vnode.el).toBeInstanceOf(HTMLElement)
    expect(vnode.el.tagName).toBe('P')
  })

  it('should set attributes on the element', () => {
    const vnode = h('div', { id: 'test', class: 'container' }, 'content')
    mount(vnode, container)

    expect(vnode.el.getAttribute('id')).toBe('test')
    expect(vnode.el.getAttribute('class')).toBe('container')
  })

  it('should add event listeners for props starting with "on"', () => {
    const onClick = vi.fn()
    const vnode = h('button', { onClick }, 'Click me')
    mount(vnode, container)

    vnode.el.click()
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('should mount children array recursively', () => {
    const vnode = h('ul', null, [
      h('li', null, 'item 1'),
      h('li', null, 'item 2'),
      h('li', null, 'item 3'),
    ])
    mount(vnode, container)

    const listItems = container.querySelectorAll('li')
    expect(listItems).toHaveLength(3)
    expect(listItems[0].textContent).toBe('item 1')
    expect(listItems[2].textContent).toBe('item 3')
  })

  it('should handle nested elements', () => {
    const vnode = h('div', { class: 'wrapper' }, [
      h('h1', null, 'Title'),
      h('p', null, 'Paragraph'),
    ])
    mount(vnode, container)

    expect(container.querySelector('h1').textContent).toBe('Title')
    expect(container.querySelector('p').textContent).toBe('Paragraph')
    expect(container.querySelector('.wrapper')).not.toBeNull()
  })

  it('should handle an element with no props and no children', () => {
    const vnode = h('hr', null, null)
    mount(vnode, container)
    expect(container.innerHTML).toBe('<hr>')
  })
})

describe('patch', () => {
  let container

  beforeEach(() => {
    container = document.createElement('div')
    document.body.appendChild(container)
  })

  it('should replace element when tags differ', () => {
    const n1 = h('div', null, 'old')
    mount(n1, container)

    const n2 = h('span', null, 'new')
    patch(n1, n2)

    expect(container.querySelector('div')).toBeNull()
    expect(container.querySelector('span')).not.toBeNull()
    expect(container.querySelector('span').textContent).toBe('new')
  })

  it('should update text content when children are strings', () => {
    const n1 = h('p', null, 'old text')
    mount(n1, container)

    const n2 = h('p', null, 'new text')
    patch(n1, n2)

    expect(n2.el.textContent).toBe('new text')
  })

  it('should not update text content when strings are the same', () => {
    const n1 = h('p', null, 'same')
    mount(n1, container)

    const n2 = h('p', null, 'same')
    patch(n1, n2)

    expect(n2.el.textContent).toBe('same')
  })

  it('should update changed attributes', () => {
    const n1 = h('div', { class: 'old', id: 'box' }, 'content')
    mount(n1, container)

    const n2 = h('div', { class: 'new', id: 'box' }, 'content')
    patch(n1, n2)

    expect(n2.el.getAttribute('class')).toBe('new')
    expect(n2.el.getAttribute('id')).toBe('box')
  })

  it('should remove attributes not in the new vnode', () => {
    const n1 = h('div', { class: 'old', 'data-x': 'remove-me' }, 'content')
    mount(n1, container)

    const n2 = h('div', { class: 'old' }, 'content')
    patch(n1, n2)

    expect(n2.el.hasAttribute('data-x')).toBe(false)
  })

  it('should add new children when new has more children', () => {
    const n1 = h('ul', null, [
      h('li', null, 'a'),
    ])
    mount(n1, container)

    const n2 = h('ul', null, [
      h('li', null, 'a'),
      h('li', null, 'b'),
      h('li', null, 'c'),
    ])
    patch(n1, n2)

    const items = n2.el.querySelectorAll('li')
    expect(items).toHaveLength(3)
    expect(items[1].textContent).toBe('b')
    expect(items[2].textContent).toBe('c')
  })

  it('should remove extra children when new has fewer children', () => {
    const n1 = h('ul', null, [
      h('li', null, 'a'),
      h('li', null, 'b'),
      h('li', null, 'c'),
    ])
    mount(n1, container)

    const n2 = h('ul', null, [
      h('li', null, 'a'),
    ])
    patch(n1, n2)

    const items = n2.el.querySelectorAll('li')
    expect(items).toHaveLength(1)
  })

  it('should replace old array children with new string children', () => {
    const n1 = h('div', null, [
      h('span', null, 'child'),
    ])
    mount(n1, container)

    const n2 = h('div', null, 'just text')
    patch(n1, n2)

    expect(n2.el.innerHTML).toBe('just text')
  })

  it('should replace old string children with new array children', () => {
    const n1 = h('div', null, 'text only')
    mount(n1, container)

    const n2 = h('div', null, [
      h('span', null, 'child 1'),
      h('span', null, 'child 2'),
    ])
    patch(n1, n2)

    const spans = n2.el.querySelectorAll('span')
    expect(spans).toHaveLength(2)
    expect(spans[0].textContent).toBe('child 1')
  })

  it('should handle patching with event listeners', () => {
    const oldClick = vi.fn()
    const newClick = vi.fn()

    const n1 = h('button', { onClick: oldClick }, 'btn')
    mount(n1, container)

    const n2 = h('button', { onClick: newClick }, 'btn')
    patch(n1, n2)

    n2.el.click()
    expect(newClick).toHaveBeenCalledTimes(1)
  })

  it('should preserve the el reference in n2 when tags are the same', () => {
    const n1 = h('div', null, 'content')
    mount(n1, container)

    const n2 = h('div', null, 'updated')
    patch(n1, n2)

    expect(n2.el).toBe(n1.el)
  })
})
