import { GymsRepository } from '@/repositories/gyms-repository.js'
import { InMemoryGymsRepository } from '@/repositories/in-memory/in-memory-gyms-repository.js'
import { beforeEach, describe, expect, it } from 'vitest'
import { SearchGymsUseCase } from './search-gyms.js'

describe('Search Gyms Use Case', () => {
  let gymsRepository: GymsRepository
  let sut: SearchGymsUseCase

  beforeEach(() => {
    gymsRepository = new InMemoryGymsRepository()
    sut = new SearchGymsUseCase(gymsRepository)
  })

  it('should be able to search for gyms', async () => {
    await gymsRepository.create({
      name: 'Node.js Gym',
      description: null,
      phone: null,
      latitude: -16.7091025,
      longitude: -49.3292242,
    })

    await gymsRepository.create({
      name: 'React.js Gym',
      description: null,
      phone: null,
      latitude: -16.7091025,
      longitude: -49.3292242,
    })

    const { gyms } = await sut.execute({
      query: 'Node.js',
      page: 1,
    })

    expect(gyms).toHaveLength(1)
    expect(gyms).toEqual([expect.objectContaining({ name: 'Node.js Gym' })])
  })

  it('should be able to fetch paginated gyms search', async () => {
    for (let i = 1; i <= 22; i++) {
      await gymsRepository.create({
        name: `Node.js Gym ${i}`,
        description: null,
        phone: null,
        latitude: -16.7091025,
        longitude: -49.3292242,
      })
    }

    const { gyms } = await sut.execute({
      query: 'Node.js',
      page: 2,
    })

    expect(gyms).toHaveLength(2)
    expect(gyms).toEqual([
      expect.objectContaining({ name: 'Node.js Gym 21' }),
      expect.objectContaining({ name: 'Node.js Gym 22' }),
    ])
  })
})
