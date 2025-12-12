
export interface HttpResponse<T> {
  data: T | null;
  error_code: string;
  successful: boolean;
}
