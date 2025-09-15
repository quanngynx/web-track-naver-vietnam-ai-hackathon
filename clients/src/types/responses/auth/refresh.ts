export interface RefreshTokensResponse {
  message: string
  status: number
  metadata: {
    tokens: {
      accessToken: string
      refreshToken: string
    }
  }
}


