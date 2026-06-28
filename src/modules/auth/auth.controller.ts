import { Body, Controller, Post, Req, Res } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { AuthRegisterDto, AuthRegisterResponseDto } from "./dto/register.dto";
import { AuthLoginDto } from "./dto/login.dto";
import * as express from "express";
import { GetCookie } from "@/common/decorators/get-cookie.decorator";
import { ApiOkResponse } from "@nestjs/swagger";
// import { JwtAuthGuard } from "@/guards/jwt-auth.guard";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  private readonly REFRESH_TOKEN_COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 дней
  };
  private readonly ACCESS_TOKEN_COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    maxAge: 15 * 60 * 1000, // 15 минут
  };
  private setCookies(res: express.Response, access: string, refresh: string) {
    res.cookie("accessToken", access, this.ACCESS_TOKEN_COOKIE_OPTIONS);
    res.cookie("refreshToken", refresh, this.REFRESH_TOKEN_COOKIE_OPTIONS);
  }

  @Post("register")
  async register(
    @Body() data: AuthRegisterDto,
    @Res() res: express.Response,
  ): Promise<express.Response> {
    const result = await this.authService.register(data);
    this.setCookies(res, result.accessToken, result.refreshToken);
    return res.status(201).json({
      user: result.user,
    });
  }

  @Post("login")
  @ApiOkResponse({ type: AuthRegisterResponseDto })
  async login(
    @Body() data: AuthLoginDto,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const { user, accessToken, refreshToken } =
      await this.authService.login(data);
    this.setCookies(res, accessToken, refreshToken);
    return {
      user,
      accessToken,
      message: "Login successful",
    };
  }

  // @UseGuards(JwtAuthGuard)
  @Post("refresh")
  async refresh(
    @GetCookie("refreshToken") refreshToken: string,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const { accessToken, refreshToken: newRefreshToken } =
      await this.authService.refreshTokens(refreshToken);
    this.setCookies(res, accessToken, newRefreshToken);
    return {
      success: true,
      message: "Refresh successful",
    };
  }

  @Post("logout")
  async logout(
    @Res({ passthrough: true }) res: express.Response,
    @Req() req: express.Request,
    // @GetCookie("refreshToken") refreshToken?: string,
    // @GetCookie("accessToken") accessToken?: string,
  ) {
    const accessToken = req.cookies?.["accessToken"] as string;
    const refreshToken = req.cookies?.["refreshToken"] as string;
    res.clearCookie("accessToken", {
      httpOnly: this.ACCESS_TOKEN_COOKIE_OPTIONS.httpOnly,
      secure: this.ACCESS_TOKEN_COOKIE_OPTIONS.secure,
      sameSite: this.ACCESS_TOKEN_COOKIE_OPTIONS.sameSite,
    });

    res.clearCookie("refreshToken", {
      httpOnly: this.REFRESH_TOKEN_COOKIE_OPTIONS.httpOnly,
      secure: this.REFRESH_TOKEN_COOKIE_OPTIONS.secure,
      sameSite: this.REFRESH_TOKEN_COOKIE_OPTIONS.sameSite,
    });
    return this.authService.logout(accessToken, refreshToken);
  }
}
