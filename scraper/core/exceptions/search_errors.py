class ProductSearchError(Exception):
    """Raised when the app cannot fetch live search results."""


class ProductSearchConfigurationError(ProductSearchError):
    """Raised when the live search provider is missing required configuration."""
