import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: 'SECRET_KEY_123', // Must match the key in auth.module
    });
  }

  async validate(payload: any) {
    // This adds the user info to the Request object
    // usage: req.user.id, req.user.role
    return { id: payload.sub, email: payload.email, role: payload.role };
  }
}
