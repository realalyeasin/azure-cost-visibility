
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getMonthlyCosts } from './api'

describe('Monthly cost API', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('fetches monthly cost data successfully', async () => {
    const mockData = [
      { month: '2026-12', cost: 0.4 },
    ]

    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockData,
    })

    vi.stubGlobal('fetch', mockFetch)

    const result = await getMonthlyCosts()

    expect(result).toEqual(mockData)
    expect(mockFetch).toHaveBeenCalledTimes(1)
  })
})
