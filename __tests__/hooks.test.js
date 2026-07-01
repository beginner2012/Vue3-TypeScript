import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { ref, computed, nextTick, isRef } from 'vue'
import useCounter from '../chapter10/01_composition_api/src/11_compositionAPI综合练习/hooks/useCounter.js'
import useTitle from '../chapter10/01_composition_api/src/11_compositionAPI综合练习/hooks/useTitle.js'
import useScrollPosition from '../chapter10/01_composition_api/src/11_compositionAPI综合练习/hooks/useScrollPosition.js'
import useDebounceRef from '../chapter10/01_composition_api/src/06_ref其他知识点/hooks/useDebounceRef.js'

describe('useCounter', () => {
  it('should return counter with initial value 100', () => {
    const { counter } = useCounter()
    expect(counter.value).toBe(100)
  })

  it('should return a computed doubleCounter', () => {
    const { counter, doubleCounter } = useCounter()
    expect(doubleCounter.value).toBe(200)
  })

  it('should increment the counter', () => {
    const { counter, increment } = useCounter()
    increment()
    expect(counter.value).toBe(101)
  })

  it('should decrement the counter', () => {
    const { counter, decrement } = useCounter()
    decrement()
    expect(counter.value).toBe(99)
  })

  it('should update doubleCounter when counter changes', () => {
    const { counter, doubleCounter, increment } = useCounter()
    increment()
    increment()
    expect(counter.value).toBe(102)
    expect(doubleCounter.value).toBe(204)
  })

  it('should return all expected properties', () => {
    const result = useCounter()
    expect(result).toHaveProperty('counter')
    expect(result).toHaveProperty('doubleCounter')
    expect(result).toHaveProperty('increment')
    expect(result).toHaveProperty('decrement')
  })

  it('should handle multiple increments and decrements', () => {
    const { counter, doubleCounter, increment, decrement } = useCounter()
    increment()
    increment()
    increment()
    decrement()
    expect(counter.value).toBe(102)
    expect(doubleCounter.value).toBe(204)
  })
})

describe('useTitle', () => {
  beforeEach(() => {
    document.title = ''
  })

  it('should set document title to default value', async () => {
    useTitle()
    await nextTick()
    expect(document.title).toBe('默认的title')
  })

  it('should set document title to provided value', async () => {
    useTitle('Custom Title')
    await nextTick()
    expect(document.title).toBe('Custom Title')
  })

  it('should return a ref', () => {
    const titleRef = useTitle('Test')
    expect(isRef(titleRef)).toBe(true)
  })

  it('should update document title when ref value changes', async () => {
    const titleRef = useTitle('Initial')
    await nextTick()
    expect(document.title).toBe('Initial')

    titleRef.value = 'Updated'
    await nextTick()
    expect(document.title).toBe('Updated')
  })
})

describe('useScrollPosition', () => {
  it('should return scrollX and scrollY refs initialized to 0', () => {
    const { scrollX, scrollY } = useScrollPosition()
    expect(scrollX.value).toBe(0)
    expect(scrollY.value).toBe(0)
  })

  it('should return refs', () => {
    const { scrollX, scrollY } = useScrollPosition()
    expect(isRef(scrollX)).toBe(true)
    expect(isRef(scrollY)).toBe(true)
  })

  it('should update values on scroll event', () => {
    const { scrollX, scrollY } = useScrollPosition()

    Object.defineProperty(window, 'scrollX', { value: 100, writable: true, configurable: true })
    Object.defineProperty(window, 'scrollY', { value: 250, writable: true, configurable: true })

    document.dispatchEvent(new Event('scroll'))

    expect(scrollX.value).toBe(100)
    expect(scrollY.value).toBe(250)
  })
})

describe('useDebounceRef', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('should return initial value immediately', () => {
    const dRef = useDebounceRef('hello')
    expect(dRef.value).toBe('hello')
  })

  it('should return a ref-like object', () => {
    const dRef = useDebounceRef(42)
    expect(isRef(dRef)).toBe(true)
  })

  it('should not update value immediately on set', () => {
    const dRef = useDebounceRef('initial', 300)
    dRef.value = 'updated'

    // Value not updated yet (debounce not elapsed)
    expect(dRef.value).toBe('initial')
  })

  it('should update value after the debounce delay', () => {
    const dRef = useDebounceRef('initial', 300)
    dRef.value = 'updated'

    vi.advanceTimersByTime(300)
    expect(dRef.value).toBe('updated')
  })

  it('should use default delay of 300ms', () => {
    const dRef = useDebounceRef('initial')
    dRef.value = 'new'

    vi.advanceTimersByTime(299)
    expect(dRef.value).toBe('initial')

    vi.advanceTimersByTime(1)
    expect(dRef.value).toBe('new')
  })

  it('should reset timer on rapid sets (debounce behavior)', () => {
    const dRef = useDebounceRef('initial', 300)
    dRef.value = 'first'

    vi.advanceTimersByTime(200)
    dRef.value = 'second'

    vi.advanceTimersByTime(200)
    // 'first' timer should have been cleared
    expect(dRef.value).toBe('initial')

    vi.advanceTimersByTime(100)
    expect(dRef.value).toBe('second')
  })

  it('should handle custom delay values', () => {
    const dRef = useDebounceRef('start', 500)
    dRef.value = 'end'

    vi.advanceTimersByTime(499)
    expect(dRef.value).toBe('start')

    vi.advanceTimersByTime(1)
    expect(dRef.value).toBe('end')
  })
})
