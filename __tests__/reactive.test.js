import { describe, it, expect, vi } from 'vitest'
import { Dep, watchEffect, getDep, reactive } from '../chapter19/learn_vuesource/04_Mini-Vue3/reactive.js'

describe('Dep', () => {
  it('should create a Dep with empty subscribers', () => {
    const dep = new Dep()
    expect(dep.subscribers.size).toBe(0)
  })

  it('should not add subscriber when activeEffect is null', () => {
    const dep = new Dep()
    dep.depend()
    expect(dep.subscribers.size).toBe(0)
  })

  it('should notify all subscribers', () => {
    const dep = new Dep()
    const fn1 = vi.fn()
    const fn2 = vi.fn()
    dep.subscribers.add(fn1)
    dep.subscribers.add(fn2)

    dep.notify()

    expect(fn1).toHaveBeenCalledTimes(1)
    expect(fn2).toHaveBeenCalledTimes(1)
  })

  it('should not duplicate subscribers in the Set', () => {
    const dep = new Dep()
    const fn = vi.fn()
    dep.subscribers.add(fn)
    dep.subscribers.add(fn)

    dep.notify()
    expect(fn).toHaveBeenCalledTimes(1)
  })
})

describe('watchEffect', () => {
  it('should execute the effect function immediately', () => {
    const fn = vi.fn()
    watchEffect(fn)
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('should collect dependencies during effect execution', () => {
    const obj = { count: 0 }
    const state = reactive(obj)
    const fn = vi.fn(() => {
      void state.count
    })

    watchEffect(fn)
    expect(fn).toHaveBeenCalledTimes(1)

    state.count = 1
    expect(fn).toHaveBeenCalledTimes(2)
  })

  it('should reset activeEffect to null after execution', () => {
    const fn = vi.fn()
    watchEffect(fn)
    // activeEffect should be null after watchEffect completes
    // We verify this indirectly: a new Dep.depend() should not add anything
    const dep = new Dep()
    dep.depend()
    expect(dep.subscribers.size).toBe(0)
  })
})

describe('getDep', () => {
  it('should create a new Dep for a new target/key pair', () => {
    const target = {}
    const dep = getDep(target, 'foo')
    expect(dep).toBeInstanceOf(Dep)
  })

  it('should return the same Dep for the same target/key', () => {
    const target = {}
    const dep1 = getDep(target, 'bar')
    const dep2 = getDep(target, 'bar')
    expect(dep1).toBe(dep2)
  })

  it('should return different Deps for different keys on the same target', () => {
    const target = {}
    const dep1 = getDep(target, 'a')
    const dep2 = getDep(target, 'b')
    expect(dep1).not.toBe(dep2)
  })

  it('should return different Deps for different targets with the same key', () => {
    const target1 = {}
    const target2 = {}
    const dep1 = getDep(target1, 'x')
    const dep2 = getDep(target2, 'x')
    expect(dep1).not.toBe(dep2)
  })
})

describe('reactive', () => {
  it('should return a proxy that reads underlying values', () => {
    const raw = { name: 'test', count: 42 }
    const state = reactive(raw)
    expect(state.name).toBe('test')
    expect(state.count).toBe(42)
  })

  it('should update the underlying object on set', () => {
    const raw = { count: 0 }
    const state = reactive(raw)
    state.count = 10
    expect(raw.count).toBe(10)
  })

  it('should trigger effects when a reactive property changes', () => {
    const state = reactive({ count: 0 })
    const results = []

    watchEffect(() => {
      results.push(state.count)
    })

    expect(results).toEqual([0])

    state.count = 5
    expect(results).toEqual([0, 5])

    state.count = 10
    expect(results).toEqual([0, 5, 10])
  })

  it('should only trigger effects that depend on the changed property', () => {
    const state = reactive({ a: 1, b: 2 })
    const fnA = vi.fn(() => void state.a)
    const fnB = vi.fn(() => void state.b)

    watchEffect(fnA)
    watchEffect(fnB)

    expect(fnA).toHaveBeenCalledTimes(1)
    expect(fnB).toHaveBeenCalledTimes(1)

    state.a = 100
    expect(fnA).toHaveBeenCalledTimes(2)
    expect(fnB).toHaveBeenCalledTimes(1)

    state.b = 200
    expect(fnA).toHaveBeenCalledTimes(2)
    expect(fnB).toHaveBeenCalledTimes(2)
  })

  it('should support multiple effects on the same property', () => {
    const state = reactive({ count: 0 })
    const fn1 = vi.fn(() => void state.count)
    const fn2 = vi.fn(() => void state.count)

    watchEffect(fn1)
    watchEffect(fn2)

    state.count = 1
    expect(fn1).toHaveBeenCalledTimes(2)
    expect(fn2).toHaveBeenCalledTimes(2)
  })

  it('should handle nested object properties', () => {
    const state = reactive({ nested: { value: 1 } })
    const results = []

    watchEffect(() => {
      results.push(state.nested)
    })

    const newNested = { value: 2 }
    state.nested = newNested
    expect(results.length).toBe(2)
    expect(results[1]).toBe(newNested)
  })

  it('should handle computed-like derived values in effects', () => {
    const state = reactive({ price: 10, quantity: 3 })
    let total = 0

    watchEffect(() => {
      total = state.price * state.quantity
    })

    expect(total).toBe(30)

    state.price = 20
    expect(total).toBe(60)

    state.quantity = 5
    expect(total).toBe(100)
  })
})
