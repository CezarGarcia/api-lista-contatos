export interface ErrorResponseBody {
  mensagem: string;
}

export abstract class AppError extends Error {
  protected constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = new.target.name;
  }

  toResponseBody(): ErrorResponseBody {
    return { mensagem: this.message };
  }
}
