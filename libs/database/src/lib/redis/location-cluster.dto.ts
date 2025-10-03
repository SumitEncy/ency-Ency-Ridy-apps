import {
  Field,
  GraphQLISODateTime,
  ID,
  InputType,
  Int,
  ObjectType,
} from '@nestjs/graphql';
import { Point } from '../interfaces/point';

@ObjectType('DriverLocationUpdate')
export class DriverLocationUpdateDTO {
  @Field(() => Point, { nullable: false })
  point!: Point;
  @Field(() => ID, { nullable: false })
  driverId!: number;
  @Field(() => [ID])
  orderIds!: number[];
  @Field(() => GraphQLISODateTime)
  lastUpdatedAt!: Date;
}

@ObjectType('ClusteredLocation')
export class ClusteredLocationDTO {
  @Field(() => String, { nullable: false })
  h3Index!: string;
  @Field(() => Point, { nullable: false })
  location: Point;
  @Field(() => Int, { nullable: false })
  count: number;
}

@ObjectType('IdentifiedLocation')
export class IdentifiedLocationDTO {
  @Field(() => Point, { nullable: false })
  location: Point;
  @Field(() => ID, { nullable: false })
  id: number;
}

@ObjectType('BoundedLocations')
export class BoundedLocationsDTO {
  @Field(() => [ClusteredLocationDTO], { nullable: false })
  clusters!: ClusteredLocationDTO[];
  @Field(() => [DriverLocationUpdateDTO], { nullable: false })
  singles!: DriverLocationUpdateDTO[];
  @Field(() => [String], { nullable: false })
  h3IndexesInView: string[];
  @Field(() => Int, { nullable: false })
  h3Resolution!: number;
  @Field(() => Int, { nullable: false })
  totalCount!: number;
}

@InputType('BoundsInput')
export class BoundsInput {
  @Field(() => Point, { nullable: false })
  northEast!: Point;
  @Field(() => Point, { nullable: false })
  southWest!: Point;
  @Field(() => Int, { nullable: true })
  zoom?: number;
}
