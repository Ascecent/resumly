<?php

declare(strict_types=1);

namespace App\Enums\Concerns;

trait EnumToArray
{
    /**
     * @return list<string>
     */
    public static function toArray(): array
    {
        return array_map(
            static fn (self $instance): string => (string) $instance->value,
            self::cases(),
        );
    }

    /**
     * @return list<array{id: string|int, value: string|int, label: string}>
     */
    public static function toSelectArray(): array
    {
        return array_map(
            static fn (self $instance): array => [
                'id' => $instance->value,
                'value' => $instance->value,
                'label' => $instance->getLabel(),
            ],
            self::cases(),
        );
    }

    /**
     * @return array{value: string|int, label: string}
     */
    public function toFlatArray(): array
    {
        return [
            'label' => $this->getLabel(),
            'value' => $this->value,
        ];
    }

    public function getLabel(): string
    {
        return (string) $this->value;
    }
}
