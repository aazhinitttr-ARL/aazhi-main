from __future__ import annotations

from typing import Any

from pydantic import BaseModel


class SiteSettingsSchema(BaseModel):
    model_config = {"extra": "allow"}

    siteName: str | None = None
    siteDescription: str | None = None
    contactEmail: str | None = None
    contactPhone: str | None = None
    workingHours: str | None = None
    footerContent: str | None = None
    homepageStats: list[dict] | None = None
    heroName: str | None = None
    heroDesignation: str | None = None
    heroDepartment: str | None = None
    heroInstitution: str | None = None
    heroPhoto: str | None = None
    heroPhotoAlt: str | None = None
    heroTitle: Any = None  # legacy multilingual title; prefer heroName etc.
    heroSubtitle: str | None = None
    heroDescription: str | None = None
    heroBgImage: str | None = None
    heroBgVideo: str | None = None
    heroMediaType: str | None = None
    institutionLogo: str | None = None
    institutionLogoAlt: str | None = None
    websiteLogo: str | None = None
    websiteLogoAlt: str | None = None
    aboutLabTitle: str | None = None
    aboutLabDesc: str | None = None
    visionText: str | None = None
    missionText: str | None = None
    googleMapsEmbedUrl: str | None = None
    googleMapsUrl: str | None = None
    latitude: str | None = None
    longitude: str | None = None
    address: str | None = None
    additionalAddress: str | None = None
