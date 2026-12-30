<?php

declare(strict_types=1);

namespace App\Enums;

use App\Enums\Concerns\EnumToArray;

enum ResumeSectionTypeEnum: string
{
    use EnumToArray;

    case PROFILE = 'profile';
    case EXPERIENCE = 'experience';
    case EDUCATION = 'education';
    case SKILLS = 'skills';
    case LANGUAGES = 'languages';
    case PROJECTS = 'projects';
    case CERTIFICATES = 'certificates';
    case COURSES = 'courses';
    case AWARDS = 'awards';
    case ORGANIZATIONS = 'organizations';
    case PUBLICATIONS = 'publications';
    case VOLUNTEER = 'volunteer';
    case INTERESTS = 'interests';
    case REFERENCES = 'references';
    case CUSTOM = 'custom';

    public function getLabel(): string
    {
        return $this->defaultHeading(LocaleCodeEnum::ENGLISH->value);
    }

    public function defaultHeading(string $locale): string
    {
        $english = match ($this) {
            self::PROFILE => 'Profile',
            self::EXPERIENCE => 'Experience',
            self::EDUCATION => 'Education',
            self::SKILLS => 'Skills',
            self::LANGUAGES => 'Languages',
            self::PROJECTS => 'Projects',
            self::CERTIFICATES => 'Certificates',
            self::COURSES => 'Courses',
            self::AWARDS => 'Awards',
            self::ORGANIZATIONS => 'Organizations',
            self::PUBLICATIONS => 'Publications',
            self::VOLUNTEER => 'Volunteer',
            self::INTERESTS => 'Interests',
            self::REFERENCES => 'References',
            self::CUSTOM => 'Custom',
        };

        if ($locale !== LocaleCodeEnum::SPANISH->value) {
            return $english;
        }

        return match ($this) {
            self::PROFILE => 'Perfil',
            self::EXPERIENCE => 'Experiencia',
            self::EDUCATION => 'Educación',
            self::SKILLS => 'Habilidades',
            self::LANGUAGES => 'Idiomas',
            self::PROJECTS => 'Proyectos',
            self::CERTIFICATES => 'Certificados',
            self::COURSES => 'Cursos',
            self::AWARDS => 'Premios',
            self::ORGANIZATIONS => 'Organizaciones',
            self::PUBLICATIONS => 'Publicaciones',
            self::VOLUNTEER => 'Voluntariado',
            self::INTERESTS => 'Intereses',
            self::REFERENCES => 'Referencias',
            self::CUSTOM => 'Personalizado',
        };
    }

    public function usesLevel(): bool
    {
        return $this === self::SKILLS || $this === self::LANGUAGES;
    }

    public function usesDescription(): bool
    {
        return ! in_array($this, [self::PROFILE, self::SKILLS, self::LANGUAGES, self::INTERESTS], true);
    }

    public function usesDates(): bool
    {
        return $this->usesDescription();
    }

    public function translatesEntries(): bool
    {
        return ! in_array($this, [self::SKILLS, self::CERTIFICATES, self::REFERENCES], true);
    }
}
