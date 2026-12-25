import crypto from "crypto";

class AuthService {
  static generateRefreshToken() {
    return crypto.randomBytes(32).toString("hex");
  }

  static hashRefreshToken(refreshToken: string) {
    return crypto.createHash("sha256").update(refreshToken).digest("hex");
  }
}
export default AuthService;
