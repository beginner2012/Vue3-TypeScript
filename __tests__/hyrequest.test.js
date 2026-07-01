import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import axios from 'axios'

vi.mock('axios', () => {
  const interceptors = () => {
    const handlers = []
    return {
      use: vi.fn((fulfilled, rejected) => {
        handlers.push({ fulfilled, rejected })
        return handlers.length - 1
      }),
      handlers,
    }
  }

  const createInstance = () => {
    const inst = {
      interceptors: {
        request: interceptors(),
        response: interceptors(),
      },
      request: vi.fn(),
    }
    return inst
  }

  return {
    default: {
      create: vi.fn(() => createInstance()),
    },
  }
})

// We test the final version (index.ts) which has the most features
// Since it's TS, we need to handle the import carefully
// The module path needs to be importable - vitest handles .ts files

describe('HYRequest (index.ts - v4 final version)', () => {
  let HYRequest

  beforeEach(async () => {
    vi.clearAllMocks()
    // Dynamic import to get fresh module
    const mod = await import('../chapter16/01_learn_integrating_libs/src/service/request/index.ts')
    HYRequest = mod.default
  })

  it('should create an axios instance with the given config', () => {
    const config = { baseURL: 'https://api.example.com', timeout: 5000 }
    const request = new HYRequest(config)

    expect(axios.create).toHaveBeenCalledWith(config)
    expect(request.instance).toBeDefined()
  })

  it('should register custom interceptors from config', () => {
    const requestInterceptor = vi.fn((config) => config)
    const responseInterceptor = vi.fn((res) => res)

    const config = {
      baseURL: 'https://api.example.com',
      interceptors: {
        requestInterceptor,
        responseInterceptor,
      },
    }
    const request = new HYRequest(config)

    // Custom interceptors should be registered
    expect(request.instance.interceptors.request.use).toHaveBeenCalled()
    expect(request.instance.interceptors.response.use).toHaveBeenCalled()
  })

  it('should register global interceptors for all instances', () => {
    const request = new HYRequest({ baseURL: 'https://api.example.com' })

    // Global interceptors are always added (2 calls for request, 2 for response):
    // 1st call: custom interceptors (even if undefined)
    // 2nd call: global interceptors
    expect(request.instance.interceptors.request.use).toHaveBeenCalledTimes(2)
    expect(request.instance.interceptors.response.use).toHaveBeenCalledTimes(2)
  })

  it('should store interceptors from config', () => {
    const interceptors = {
      requestInterceptor: vi.fn((config) => config),
      requestInterceptorCatch: vi.fn(),
    }
    const request = new HYRequest({
      baseURL: 'https://api.example.com',
      interceptors,
    })

    expect(request.interceptors).toBe(interceptors)
  })

  it('should call instance.request when request() is called', async () => {
    const request = new HYRequest({ baseURL: 'https://api.example.com' })
    const mockData = { id: 1, name: 'test' }
    request.instance.request.mockResolvedValueOnce(mockData)

    const result = await request.request({ url: '/users' })
    expect(request.instance.request).toHaveBeenCalledWith({ url: '/users' })
    expect(result).toEqual(mockData)
  })

  it('should reject when instance.request fails', async () => {
    const request = new HYRequest({ baseURL: 'https://api.example.com' })
    const mockError = new Error('Network Error')
    request.instance.request.mockRejectedValueOnce(mockError)

    await expect(request.request({ url: '/fail' })).rejects.toThrow('Network Error')
  })

  it('should have get method that calls request with GET method', async () => {
    const request = new HYRequest({ baseURL: 'https://api.example.com' })
    const mockData = { data: 'test' }
    request.instance.request.mockResolvedValueOnce(mockData)

    const result = await request.get({ url: '/test' })

    expect(request.instance.request).toHaveBeenCalledWith(
      expect.objectContaining({ url: '/test', method: 'GET' })
    )
    expect(result).toEqual(mockData)
  })

  it('should have post method that calls request with POST method', async () => {
    const request = new HYRequest({ baseURL: 'https://api.example.com' })
    const mockData = { success: true }
    request.instance.request.mockResolvedValueOnce(mockData)

    const result = await request.post({ url: '/create', data: { name: 'new' } })

    expect(request.instance.request).toHaveBeenCalledWith(
      expect.objectContaining({ method: 'POST' })
    )
    expect(result).toEqual(mockData)
  })

  it('should have delete method that calls request with DELETE method', async () => {
    const request = new HYRequest({ baseURL: 'https://api.example.com' })
    request.instance.request.mockResolvedValueOnce({ deleted: true })

    await request.delete({ url: '/item/1' })

    expect(request.instance.request).toHaveBeenCalledWith(
      expect.objectContaining({ url: '/item/1', method: 'DELETE' })
    )
  })

  it('should have patch method that calls request with PATCH method', async () => {
    const request = new HYRequest({ baseURL: 'https://api.example.com' })
    request.instance.request.mockResolvedValueOnce({ updated: true })

    await request.patch({ url: '/item/1', data: { name: 'updated' } })

    expect(request.instance.request).toHaveBeenCalledWith(
      expect.objectContaining({ method: 'PATCH' })
    )
  })
})

describe('HYRequest (index-v1.ts - basic version)', () => {
  let HYRequestV1

  beforeEach(async () => {
    vi.clearAllMocks()
    const mod = await import('../chapter16/01_learn_integrating_libs/src/service/request/index-v1.ts')
    HYRequestV1 = mod.default
  })

  it('should create an axios instance', () => {
    const request = new HYRequestV1({ baseURL: 'https://api.example.com' })
    expect(axios.create).toHaveBeenCalled()
    expect(request.instance).toBeDefined()
  })

  it('should make a request and resolve with response', async () => {
    const request = new HYRequestV1({ baseURL: 'https://api.example.com' })
    const mockResponse = { data: { id: 1 }, status: 200 }
    request.instance.request.mockResolvedValueOnce(mockResponse)

    const result = await request.request({ url: '/test' })
    expect(result).toEqual(mockResponse)
  })

  it('should reject on request failure', async () => {
    const request = new HYRequestV1({ baseURL: 'https://api.example.com' })
    request.instance.request.mockRejectedValueOnce(new Error('fail'))

    await expect(request.request({ url: '/fail' })).rejects.toThrow('fail')
  })
})

describe('HYRequest (index-v2.ts - with global interceptors)', () => {
  let HYRequestV2

  beforeEach(async () => {
    vi.clearAllMocks()
    const mod = await import('../chapter16/01_learn_integrating_libs/src/service/request/index-v2.ts')
    HYRequestV2 = mod.default
  })

  it('should register global interceptors', () => {
    const request = new HYRequestV2({ baseURL: 'https://api.example.com' })

    expect(request.instance.interceptors.request.use).toHaveBeenCalledTimes(1)
    expect(request.instance.interceptors.response.use).toHaveBeenCalledTimes(1)
  })

  it('should make a request through the instance', async () => {
    const request = new HYRequestV2({ baseURL: 'https://api.example.com' })
    const mockData = { items: [] }
    request.instance.request.mockResolvedValueOnce(mockData)

    const result = await request.request({ url: '/items' })
    expect(result).toEqual(mockData)
  })
})

describe('HYRequest (index-v3.ts - with custom + global interceptors)', () => {
  let HYRequestV3

  beforeEach(async () => {
    vi.clearAllMocks()
    const mod = await import('../chapter16/01_learn_integrating_libs/src/service/request/index-v3.ts')
    HYRequestV3 = mod.default
  })

  it('should register both custom and global interceptors', () => {
    const customReqInterceptor = vi.fn((config) => config)
    const request = new HYRequestV3({
      baseURL: 'https://api.example.com',
      interceptors: {
        requestInterceptor: customReqInterceptor,
      },
    })

    // custom + global = 2 calls each
    expect(request.instance.interceptors.request.use).toHaveBeenCalledTimes(2)
    expect(request.instance.interceptors.response.use).toHaveBeenCalledTimes(2)
  })

  it('should store custom interceptors reference', () => {
    const interceptors = { requestInterceptor: vi.fn() }
    const request = new HYRequestV3({
      baseURL: 'https://api.example.com',
      interceptors,
    })
    expect(request.interceptors).toBe(interceptors)
  })
})
