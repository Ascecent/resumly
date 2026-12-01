export type JsonWrapper<T = unknown> = {
    code: string;
    data: T;
    errors?: Record<string, string[]>;
    message: string;
};
