from sqlalchemy import Column, Integer, String, Float, Text, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.db.database import Base

class Destination(Base):
    __tablename__ = "destinations"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    display_name = Column(String)
    country = Column(String)
    lat = Column(Float)
    lng = Column(Float)
    description = Column(Text)
    currency = Column(String, default="USD")

    attractions = relationship("Attraction", back_populates="destination")
    weather = relationship("WeatherData", back_populates="destination")
    costs = relationship("CostData", back_populates="destination")
    flights = relationship("FlightData", back_populates="destination")
    tips = relationship("TipData", back_populates="destination")

class Attraction(Base):
    __tablename__ = "attractions"
    id = Column(Integer, primary_key=True, index=True)
    destination_id = Column(Integer, ForeignKey("destinations.id"))
    name = Column(String)
    type = Column(String)
    rating = Column(Float)
    description = Column(Text)
    avg_cost = Column(Float)
    duration_hours = Column(Float)
    lat = Column(Float, nullable=True)
    lng = Column(Float, nullable=True)

    destination = relationship("Destination", back_populates="attractions")

class WeatherData(Base):
    __tablename__ = "weather_data"
    id = Column(Integer, primary_key=True, index=True)
    destination_id = Column(Integer, ForeignKey("destinations.id"))
    month = Column(Integer)
    temp_high = Column(Float)
    temp_low = Column(Float)
    rainfall_mm = Column(Float)
    condition = Column(String)
    best_time = Column(Boolean)

    destination = relationship("Destination", back_populates="weather")

class CostData(Base):
    __tablename__ = "cost_data"
    id = Column(Integer, primary_key=True, index=True)
    destination_id = Column(Integer, ForeignKey("destinations.id"))
    budget_level = Column(String)
    hotel_per_night = Column(Float)
    food_per_day = Column(Float)
    transport_per_day = Column(Float)

    destination = relationship("Destination", back_populates="costs")

class FlightData(Base):
    __tablename__ = "flight_data"
    id = Column(Integer, primary_key=True, index=True)
    destination_id = Column(Integer, ForeignKey("destinations.id"))
    airline = Column(String)
    duration = Column(String)
    stops = Column(Integer)
    price_usd = Column(Float)

    destination = relationship("Destination", back_populates="flights")

class TipData(Base):
    __tablename__ = "tip_data"
    id = Column(Integer, primary_key=True, index=True)
    destination_id = Column(Integer, ForeignKey("destinations.id"))
    tip_text = Column(Text)

    destination = relationship("Destination", back_populates="tips")
