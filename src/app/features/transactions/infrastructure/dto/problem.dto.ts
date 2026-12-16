/** RFC 9457 Problem Details con código estable (application/problem+json). */
export interface FieldErrorDto {
  field: string;
  message: string;
}

export interface ProblemDto {
  type?: string;
  title?: string;
  status: number;
  detail?: string;
  instance?: string;
  code: string;
  errors?: FieldErrorDto[];
}
