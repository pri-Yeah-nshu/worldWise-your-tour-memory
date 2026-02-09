import styles from "./CountryList.module.css";
import Spinner from "./Spinner";

import PropTypes from "prop-types";
import Message from "./Message";
import CountryItem from "./CountryItem";
import { useCities } from "../contexts/CityContext";

function CountryList() {
  const { cities, isLoading } = useCities();
  if (isLoading) return <Spinner />;

  const country = cities.reduce((arr, city) => {
    if (!arr.map((el) => el.country).includes(city.country)) {
      return [...arr, city];
    } else {
      return arr;
    }
  }, []);
  console.log(country);
  if (!country.length)
    return (
      <Message message="Please add your First country by clicking on map." />
    );

  return (
    <ul className={styles.countryList}>
      {country.map((country) => (
        <CountryItem country={country} key={country.id} />
      ))}
    </ul>
  );
}
CountryList.propTypes = {
  cities: PropTypes.array.isRequired,
  isLoading: PropTypes.bool.isRequired,
};

export default CountryList;
