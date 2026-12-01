<?php

declare(strict_types=1);

namespace App\Entities;

class Error
{
    private function __construct(protected string $code, protected string $message) {}

    public static function make(string $code, string $message): self
    {
        return new self($code, $message);
    }

    public function getCode(): string
    {
        return $this->code;
    }

    public function getMessage(): string
    {
        return $this->message;
    }
}
