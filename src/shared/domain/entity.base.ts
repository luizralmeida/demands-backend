export abstract class EntityBase {
  abstract get id(): string | number;

  readonly createdAt: Date;
  readonly updatedAt: Date;

  constructor(createdAt?: Date, updatedAt?: Date) {
    this.createdAt = createdAt ?? new Date();
    this.updatedAt = updatedAt ?? new Date();
  }

  equals(other: EntityBase): boolean {
    if (other === null || other === undefined) {
      return false;
    }

    if (this === other) {
      return true;
    }

    return this.id === other.id;
  }
}
