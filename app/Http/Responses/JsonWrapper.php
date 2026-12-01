<?php

declare(strict_types=1);

namespace App\Http\Responses;

use App\Enums\JsonWrapperResultCodeEnum;
use BackedEnum;
use Illuminate\Contracts\Support\Arrayable;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

final class JsonWrapper
{
    /**
     * @param  array<string, list<string>>|null  $errors
     */
    public function __construct(
        private string $code = 'ok',
        private string $message = 'Operación exitosa',
        private mixed $data = null,
        private ?array $errors = null,
        private int $status = Response::HTTP_OK,
    ) {}

    public static function ok(): self
    {
        return new self(
            code: JsonWrapperResultCodeEnum::Success->value,
            message: JsonWrapperResultCodeEnum::Success->message(),
            status: Response::HTTP_OK,
        );
    }

    public static function fail(): self
    {
        return new self(
            code: JsonWrapperResultCodeEnum::GenericError->value,
            message: JsonWrapperResultCodeEnum::GenericError->message(),
            status: Response::HTTP_INTERNAL_SERVER_ERROR,
        );
    }

    public function withCode(string|BackedEnum $code): self
    {
        $this->code = $code instanceof BackedEnum ? (string) $code->value : $code;

        return $this;
    }

    public function withMessage(string $message): self
    {
        $this->message = $message;

        return $this;
    }

    public function withData(mixed $data): self
    {
        $this->data = $data;

        return $this;
    }

    /**
     * @param  array<string, list<string>>|null  $errors
     */
    public function withErrors(?array $errors): self
    {
        $this->errors = $errors;

        return $this;
    }

    public function withStatus(int $status): self
    {
        $this->status = $status;

        return $this;
    }

    public function respond(?int $status = null): JsonResponse
    {
        $payload = [
            'code' => $this->code,
            'message' => $this->message,
            'data' => $this->data instanceof Arrayable ? $this->data->toArray() : $this->data,
        ];

        if ($this->errors !== null) {
            $payload['errors'] = $this->errors;
        }

        return response()->json($payload)->setStatusCode($status ?? $this->status);
    }
}
