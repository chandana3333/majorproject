from dataclasses import asdict, dataclass
from typing import Optional


@dataclass(frozen=True)
class Product:
    name: str
    store: str
    price: Optional[float]
    discount: str
    rating: Optional[float]
    image: str
    link: str
    source: str = "live"

    def to_dict(self) -> dict:
        payload = asdict(self)
        payload.pop("source", None)
        return payload
