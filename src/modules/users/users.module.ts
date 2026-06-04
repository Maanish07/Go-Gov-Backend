import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { User } from "./entities/user.entity";
import { UserProfile } from "./entities/user-profile.entity";

@Module({
  imports: [TypeOrmModule.forFeature([User, UserProfile])],
  exports: [TypeOrmModule],
})
export class UsersModule {}
