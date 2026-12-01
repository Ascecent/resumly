<?php

declare(strict_types=1);

namespace App\Exceptions;

use App\Enums\JsonWrapperResultCodeEnum;
use App\Http\Responses\JsonWrapper;
use Closure;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Throwable;

class ExceptionHandler
{
    private function getHandlerForInstance(Throwable $throwable): ?Closure
    {
        $handlers = [
            AuthorizationException::class => static fn (): array => [
                'status' => Response::HTTP_FORBIDDEN,
                'message' => 'No estás autorizado a acceder a este recurso',
                'code' => JsonWrapperResultCodeEnum::AuthorizationError,
            ],
            ValidationException::class => static fn (ValidationException $e): array => [
                'status' => Response::HTTP_UNPROCESSABLE_ENTITY,
                'instance' => JsonWrapper::fail()
                    ->withCode(JsonWrapperResultCodeEnum::ValidationError)
                    ->withMessage('Se ha encontrado información inválida, verifica los errores.')
                    ->withErrors($e->errors())
                    ->withStatus(Response::HTTP_UNPROCESSABLE_ENTITY),
            ],
            ThrottleRequestsException::class => static fn (): array => [
                'status' => Response::HTTP_TOO_MANY_REQUESTS,
                'message' => 'Demasiadas solicitudes. Intenta de nuevo en unos momentos.',
                'code' => JsonWrapperResultCodeEnum::HttpError,
            ],
            HttpException::class => static function (HttpException $e): array {
                return [
                    'status' => $e->getStatusCode(),
                    'message' => $e->getMessage(),
                    'code' => JsonWrapperResultCodeEnum::HttpError,
                ];
            },
            RequestException::class => static function (RequestException $e): array {
                return [
                    'status' => $e->response->status(),
                    'message' => 'No se ha podido completar la solicitud, intenta de nuevo más tarde.',
                    'code' => JsonWrapperResultCodeEnum::HttpError,
                ];
            },
            AccessDeniedHttpException::class => static fn (): array => [
                'status' => Response::HTTP_FORBIDDEN,
                'message' => 'No estás autorizado a acceder a este recurso',
                'code' => JsonWrapperResultCodeEnum::AuthorizationError,
            ],
        ];

        return $handlers[$throwable::class] ?? null;
    }

    public function render(Throwable $exception): JsonResponse
    {
        Log::error('Exception caught at handler: '.$exception->getMessage(), [
            'exception' => $exception,
            'trace' => $exception->getTrace(),
        ]);

        $handler = $this->getHandlerForInstance($exception);
        if (! ($handler instanceof Closure)) {
            $errorMessage = match (app()->isProduction()) {
                true => 'Ha ocurrido un error inesperado, intenta de nuevo más tarde.',
                false => $exception->getMessage(),
            };

            return JsonWrapper::fail()
                ->withCode(JsonWrapperResultCodeEnum::GenericError)
                ->withMessage($errorMessage)
                ->respond();
        }

        $result = $handler($exception);
        if (isset($result['instance'])) {
            return $result['instance']->respond();
        }

        $envelope = JsonWrapper::fail()
            ->withCode($result['code'] ?? JsonWrapperResultCodeEnum::GenericError)
            ->withMessage($result['message'])
            ->withStatus($result['status']);

        return $envelope->respond();
    }
}
