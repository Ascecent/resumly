export type User = {
    id: string;
    google_id: string;
    name: string;
    email: string;
    avatar: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User | null;
};
