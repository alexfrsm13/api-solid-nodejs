import { CheckInsRepository } from '@/repositories/check-ins-repository.js'
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { CheckInUseCase } from './check-in.js'
import { InMemoryCheckInsRepository } from '@/repositories/in-memory/in-memory-check-ins-repository.js'
import { InMemoryGymsRepository } from '@/repositories/in-memory/in-memory-gyms-repository.js'
import { Decimal } from 'generated/prisma/internal/prismaNamespace.js'
import { MaxNumberOfCheckInsError } from './errors/max-number-of-check-ins-error.js'
import { MaxDistanceError } from './errors/max-distance-error.js'

describe('Check In Use Case', () => {
  let checkInsRepository: CheckInsRepository
  let gymsRepository: InMemoryGymsRepository
  let sut: CheckInUseCase

  beforeEach(() => {
    checkInsRepository = new InMemoryCheckInsRepository()
    gymsRepository = new InMemoryGymsRepository()
    sut = new CheckInUseCase(checkInsRepository, gymsRepository)

    gymsRepository.items.push({
      id: 'gym-01',
      name: 'JavaScript Gym',
      description: '',
      latitude: new Decimal(-16.3350178),
      longitude: new Decimal(-48.9064139),
      phone: '',
      created_at: new Date(),
      updated_at: new Date(),
    })

    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('should be able to check in', async () => {
    const { checkIn } = await sut.execute({
      gymId: 'gym-01',
      userId: 'user-01',
      userLatitude: -16.3350178,
      userLongitude: -48.9064139,
    })

    expect(checkIn.id).toEqual(expect.any(String))
  })

  it('should not be able to check in twice in the same day', async () => {
    vi.setSystemTime(new Date(2026, 0, 10, 7, 0, 0, 0))

    await sut.execute({
      gymId: 'gym-01',
      userId: 'user-01',
      userLatitude: -16.3350178,
      userLongitude: -48.9064139,
    })

    await expect(() =>
      sut.execute({
        gymId: 'gym-01',
        userId: 'user-01',
        userLatitude: -16.3350178,
        userLongitude: -48.9064139,
      }),
    ).rejects.toBeInstanceOf(MaxNumberOfCheckInsError)
  })

  it('should be able to check in twice but in different days', async () => {
    vi.setSystemTime(new Date(2026, 0, 10, 7, 0, 0, 0))

    await sut.execute({
      gymId: 'gym-01',
      userId: 'user-01',
      userLatitude: -16.3350178,
      userLongitude: -48.9064139,
    })

    vi.setSystemTime(new Date(2026, 0, 11, 7, 0, 0, 0))

    const { checkIn } = await sut.execute({
      gymId: 'gym-01',
      userId: 'user-01',
      userLatitude: -16.3350178,
      userLongitude: -48.9064139,
    })

    expect(checkIn.id).toEqual(expect.any(String))
  })

  it('should not be able to check in on distant gym', async () => {
    gymsRepository.items.push({
      id: 'gym-02',
      name: 'Node.js Gym',
      description: '',
      latitude: new Decimal(-16.3345616),
      longitude: new Decimal(-48.944234),
      phone: '',
      created_at: new Date(),
      updated_at: new Date(),
    })

    await expect(() =>
      sut.execute({
        gymId: 'gym-02',
        userId: 'user-01',
        userLatitude: -16.3350178,
        userLongitude: -48.9064139,
      }),
    ).rejects.toBeInstanceOf(MaxDistanceError)
  })
})
