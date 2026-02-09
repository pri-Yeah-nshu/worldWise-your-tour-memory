import styles from "./Button.module.css";
import PropTypes from "prop-types";
function Button({ onClick, type, children }) {
  return (
    <button onClick={onClick} className={`${styles.btn} ${styles[type]}`}>
      {" "}
      {children}
    </button>
  );
}

Button.propTypes = {
  onClick: PropTypes.func, // function, not strictly required
  type: PropTypes.string.isRequired, // required if class depends on it
  children: PropTypes.node.isRequired, // required for renderable content
};

export default Button;
