export abstract class ValueObjectBase<TProps> {
  protected readonly props: TProps;

  protected constructor(props: TProps) {
    this.props = Object.freeze(props);
  }

  equals(other: ValueObjectBase<TProps>): boolean {
    if (other === null || other === undefined) {
      return false;
    }

    return JSON.stringify(this.props) === JSON.stringify(other.props);
  }
}
