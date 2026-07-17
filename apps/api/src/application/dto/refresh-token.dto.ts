export interface RefreshInput {
  userId: string;
  refreshTokenId: string;
}

export interface RefreshResult {
  user: {
    id: string;
    email: string;
    name: string;
  };
  accessToken: string;
  refreshToken: string;
  refreshTokenId: string;
}
