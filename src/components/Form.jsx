// "https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=0&longitude=0"
import DatePicker from "react-datepicker";

import "react-datepicker/dist/react-datepicker.css";
import { useEffect, useState } from "react";

import styles from "./Form.module.css";
import Button from "./Button";
import ButtonBack from "./ButtonBack";
import { usePosition } from "../hooks/usePosition";
import Message from "./Message";
import Spinner from "./Spinner";
import { useCities } from "../contexts/CityContext";
import { useNavigate } from "react-router-dom";
export function convertToEmoji(countryCode) {
  const codePoints = countryCode
    .toUpperCase()
    .split("")
    .map((char) => 127397 + char.charCodeAt());
  return String.fromCodePoint(...codePoints);
}

function Form() {
  const [cityName, setCityName] = useState("");
  const [country, setCountry] = useState("");
  const [date, setDate] = useState(new Date());
  const [notes, setNotes] = useState("");
  const [isLoaingGeoCoding, setIsLoaingGeoCoding] = useState(false);

  const navigate = useNavigate();
  const { createCity, isLoading } = useCities();
  const [lat, lng] = usePosition();
  const [errorGeoCoding, setErrorGeoCoding] = useState(null);
  const [emoji, setEmoji] = useState(null);
  const BASE_URL = `https://api.bigdatacloud.net/data/reverse-geocode-client`;

  function handleSummit(e) {
    e.preventDefault();

    if (!cityName && !date) return;
    const newCity = {
      cityName,
      country,
      emoji,
      date,
      notes,
      position: { lat, lng },
    };

    createCity(newCity);
    navigate("/app/cities");
  }

  useEffect(
    function () {
      if (!lat && !lng) return;

      async function fetchCities() {
        try {
          setIsLoaingGeoCoding(true);
          const res = await fetch(
            `${BASE_URL}?latitude=${lat}&longitude=${lng}`
          );
          const data = await res.json();
          setCityName(data.city || data.locality);
          console.log(data);
          setCountry(data.countryName);
          if (!data.countryCode) {
            throw new Error(
              "Please select a valid city by clicking on the map... 🤦‍♂️"
            );
          }
          setEmoji(convertToEmoji(data.countryCode));
        } catch (err) {
          setErrorGeoCoding(err.message || "Unknown geocoding error");
        } finally {
          setIsLoaingGeoCoding(false);
        }
      }
      fetchCities();
    },
    [lat, lng, BASE_URL]
  );

  if (isLoaingGeoCoding) return <Spinner />;
  if (!lat && !lng)
    return (
      <Message
        message={"Something Went Wrong, Select Cities By Clicking on the map🙆‍♂️"}
      />
    );
  if (errorGeoCoding) return <Message message={errorGeoCoding} />;

  return (
    <form className={`${styles.form} ${isLoading ? styles.loading : ""}`}>
      <div className={styles.row}>
        <label htmlFor="cityName">City name</label>
        <input
          id="cityName"
          onChange={(e) => setCityName(e.target.value)}
          value={cityName}
        />
        <span className={styles.flag}>{emoji}</span>
      </div>

      <div className={styles.row}>
        <label htmlFor="date">When did you go to {cityName}?</label>
        <DatePicker
          selected={date}
          onChange={(date) => setDate(date)}
          dateFormat="dd-MM-yyyy"
        />
      </div>

      <div className={styles.row}>
        <label htmlFor="notes">Notes about your trip to {cityName}</label>
        <textarea
          id="notes"
          onChange={(e) => setNotes(e.target.value)}
          value={notes}
        />
      </div>

      <div className={styles.buttons}>
        <Button type="primary" onClick={handleSummit}>
          Add
        </Button>
        <ButtonBack />
      </div>
    </form>
  );
}

export default Form;
