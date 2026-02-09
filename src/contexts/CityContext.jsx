import PropTypes from "prop-types";
import {
  useContext,
  useReducer,
  useEffect,
  createContext,
  useCallback,
} from "react";

const CityContext = createContext();

const initialState = {
  cities: [],
  isLoading: false,
  currentCity: null,
  error: "",
};

function reducer(state, action) {
  switch (action.type) {
    case "loading":
      return { ...state, isLoading: true };

    case "cities/loaded":
      return { ...state, isLoading: false, cities: action.payload };

    case "city/loaded":
      return { ...state, isLoading: false, currentCity: action.payload };

    case "cities/created":
      return {
        ...state,
        isLoading: false,
        currentCity: action.payload,
        cities: [
          ...state.cities.filter(
            (city) => city.cityName !== action.payload.cityName
          ),
          action.payload,
        ],
      };

    case "cities/deleted":
      return {
        ...state,
        isLoading: false,
        cities: state.cities.filter((city) => city.id !== action.payload),
        currentCity: null,
      };

    case "rejected":
      return { ...state, isLoading: false, error: action.payload };

    default:
      throw new Error("Unknown Action Type");
  }
}

function CityProvider({ children }) {
  const [{ cities, isLoading, currentCity, error }, dispatch] = useReducer(
    reducer,
    initialState
  );

  const BASE_URL = "http://localhost:9000";

  useEffect(function () {
    async function fetchCities() {
      dispatch({ type: "loading" });

      try {
        const res = await fetch(`${BASE_URL}/cities`);
        const data = await res.json();
        dispatch({ type: "cities/loaded", payload: data });
        console.log(data);
      } catch {
        dispatch({
          type: "rejected",
          payload: "There is Some Error Loading Data...",
        });
      }
    }
    fetchCities();
  }, []);

  const getCity = useCallback(
    async function getCity(id) {
      if (currentCity && Number(id) === currentCity.id) return;
      dispatch({ type: "loading" });
      try {
        const res = await fetch(`${BASE_URL}/cities/${id}`);
        if (!res.ok) {
          throw new Error(`Failed to fetch city. Status: ${res.status}`);
        }
        const data = await res.json();
        dispatch({ type: "city/loaded", payload: data });
      } catch (e) {
        dispatch({
          type: "rejected",
          payload: "There is Some Error Loading Data...",
        });
      }
    },
    [currentCity]
  );

  async function createCity(newCity) {
    try {
      dispatch({ type: "loading" });
      const res = await fetch(`${BASE_URL}/cities`, {
        method: "POST",
        body: JSON.stringify(newCity),
        headers: {
          "Content-Type": "application/json", // fixed headers and content-type
        },
      });
      if (!res.ok) {
        throw new Error(`Failed to post city. Status: ${res.status}`);
      }
      const data = await res.json();
      console.log(data);

      dispatch({
        type: "cities/created",
        payload: data, // use data returned from API
      });
    } catch (e) {
      dispatch({
        type: "rejected",
        payload: "Something went wrong, please try again...",
      });
    }
  }

  async function deleteCity(id) {
    try {
      dispatch({ type: "loading" });
      const res = await fetch(`${BASE_URL}/cities/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        throw new Error(`Failed to delete city. Status: ${res.status}`);
      }
      dispatch({ type: "cities/deleted", payload: id }); // fixed action typo and payload key
    } catch (e) {
      dispatch({
        type: "rejected",
        payload: "Something went wrong in DELETING CITY, please try again...",
      });
    }
  }

  return (
    <CityContext.Provider
      value={{
        cities,
        isLoading,
        currentCity,
        error,
        getCity,
        createCity,
        deleteCity,
      }}
    >
      {children}
    </CityContext.Provider>
  );
}

function useCities() {
  const context = useContext(CityContext);
  if (!context) {
    throw new Error("useCities must be used within a CityProvider");
  }
  console.log(context);
  return context;
}

CityProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export { CityProvider, useCities };
