import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import * as zod from 'zod';

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  private readonly logger = new Logger(ZodValidationPipe.name);

  constructor(private schema: zod.ZodSchema) {}

  transform(value: unknown, metadata: ArgumentMetadata) {
    this.logger.debug(
      `Validating ${metadata.type} parameter: ${metadata.data || 'unknown'}`,
    );

    try {
      const parsedValue = this.schema.parse(value);
      this.logger.debug(`Validation successful for ${metadata.type} parameter`);
      return parsedValue;
    } catch (error) {
      if (error instanceof zod.ZodError) {
        this.logger.warn(
          `Validation failed for ${metadata.type} parameter: ${error.issues.length} errors`,
        );
        this.logger.debug(
          `Validation errors: ${JSON.stringify(error.issues, null, 2)}`,
        );

        const errorMessages = error.issues.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
          parameterType: metadata.type,
        }));
        throw new BadRequestException({
          message: 'Validation failed',
          errors: errorMessages,
        });
      }
      this.logger.error(`Unexpected validation error: ${error}`);
      throw new BadRequestException('Validation failed');
    }
  }
}
