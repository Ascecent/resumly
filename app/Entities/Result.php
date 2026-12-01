<?php

declare(strict_types=1);

namespace App\Entities;

/**
 * @template T
 */
class Result
{
    /**
     * @param  T  $data
     */
    public function __construct(protected bool $isSuccess, protected ?Error $error = null, protected mixed $data = null) {}

    /**
     * @param  T  $data
     * @return Result<T>
     */
    public static function success(mixed $data = null): self
    {
        return new self(isSuccess: true, data: $data);
    }

    /**
     * @return Result<null>
     */
    public static function failure(Error $error): self
    {
        return new self(isSuccess: false, error: $error);
    }

    public function isSuccess(): bool
    {
        return $this->isSuccess;
    }

    public function isFailure(): bool
    {
        return ! $this->isSuccess;
    }

    public function getError(): Error
    {
        return $this->error;
    }

    /**
     * @return T
     */
    public function getData(): mixed
    {
        return $this->data;
    }
}
