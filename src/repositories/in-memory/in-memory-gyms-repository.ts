import { Gym } from 'generated/prisma/client.js'
import { findManyNearbyParams, GymsRepository } from '../gyms-repository.js'
import { GymCreateInput } from 'generated/prisma/models.js'
import { randomUUID } from 'node:crypto'
import { Decimal } from '@prisma/client/runtime/index-browser'
import { getDistanceBetweenCoordinates } from '@/utils/get-distance-between-coordinates.js'

export class InMemoryGymsRepository implements GymsRepository {
  public items: Gym[] = []

  async findById(id: string) {
    const gym = this.items.find((item) => item.id === id)

    if (!gym) {
      return null
    }

    return gym
  }

  async create(data: GymCreateInput) {
    const gym = {
      id: data.id ?? randomUUID(),
      name: data.name,
      description: data.description ?? null,
      phone: data.phone ?? null,
      latitude: new Decimal(data.latitude.toString()),
      longitude: new Decimal(data.longitude.toString()),
      created_at: new Date(),
      updated_at: new Date(),
    }

    this.items.push(gym)

    return gym
  }

  async searchMany(query: string, page: number) {
    return this.items
      .filter((item) => item.name.includes(query))
      .slice((page - 1) * 20, page * 20)
  }

  async findManyNearby(params: findManyNearbyParams) {
    return this.items.filter((item) => {
      const MAX_DISTANCE_IN_KILOMETERS = 10

      const distance = getDistanceBetweenCoordinates(
        { latitude: params.latitude, longitude: params.longitude },
        {
          latitude: item.latitude.toNumber(),
          longitude: item.longitude.toNumber(),
        },
      )

      return distance < MAX_DISTANCE_IN_KILOMETERS
    })
  }
}
