import React from "react";
import PropTypes from "prop-types";
import styled from "styled-components";

const AOE2_RESOURCES_SHAPE = PropTypes.shape({
  url: PropTypes.string.isRequired,
  icon: PropTypes.string.isRequired,
  alt: PropTypes.string.isRequired,
});

const UserFormFields = ({
  editedRegistration,
  onInputChange,
  AOE2_RESOURCES,
}) => {
  return (
    <Wrapper>
      <div className="form-group">
        <div className="floating-input">
          <input
            className="input-text-field"
            type="text"
            placeholder=" "
            name="username"
            value={editedRegistration.username || ""}
            onChange={onInputChange}
            id="username"
          />
          <label htmlFor="username">Username</label>
        </div>
      </div>
      <div className="form-group">
        <div className="floating-input">
          <input
            className="input-text-field"
            type="text"
            placeholder=" "
            name="oldUserId"
            value={editedRegistration.oldUserId || ""}
            onChange={onInputChange}
            id="oldUserId"
          />
          <label htmlFor="oldUserId">Old User ID</label>
        </div>
      </div>
      <div className="form-group">
        <div className="floating-input">
          <input
            className="input-text-field"
            type="text"
            placeholder=" "
            name="email"
            value={editedRegistration.email || ""}
            onChange={onInputChange}
            id="email"
          />
          <label htmlFor="email">Email</label>
        </div>
      </div>
      <div className="form-group">
        <div className="floating-input">
          <input
            className="input-text-field"
            type="text"
            placeholder=" "
            name="aoe2ProfileId"
            value={editedRegistration.aoe2ProfileId || ""}
            onChange={onInputChange}
            id="aoe2ProfileId"
          />
          <label htmlFor="aoe2ProfileId">AoE2 Profile ID</label>
        </div>
      </div>
      <div className="resources-group">
        {AOE2_RESOURCES.map((resource) => (
          <a
            key={resource.url}
            href={`${resource.url}${editedRegistration.aoe2ProfileId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="resource-link"
          >
            <img
              className="rss-icon"
              src={`https://alexocampos.github.io/liga-espanhola-aoe2-static/assets/${resource.icon}`}
              alt={resource.alt}
              title={resource.alt}
            />
          </a>
        ))}
      </div>
    </Wrapper>
  );
};

const Wrapper = styled.div`
  width: 100%;
  max-width: 600px;
  margin: 0 auto;

  .form-group {
    margin-bottom: 1.5rem;
    width: 100%;
  }

  .floating-input {
    position: relative;
    width: 100%;

    label {
      position: absolute;
      left: 1rem;
      top: 50%;
      transform: translateY(-50%);
      background-color: var(--clr-dark);
      padding: 0 0.25rem;
      color: var(--clr-grey-5);
      pointer-events: none;
      transition: all 0.2s ease-out;
      font-size: 1rem;
    }

    .input-text-field {
      width: 100%;
      padding: 1rem;
      border: 2px solid var(--clr-grey-7);
      border-radius: 0.5rem;
      background-color: var(--clr-dark);
      font-size: 1rem;
      color: var(--clr-grey-3);
      transition: all 0.2s ease-out;

      &:focus {
        outline: none;
        border-color: var(--clr-grey-4);
        box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.1);
      }

      &::placeholder {
        color: var(--clr-grey-6);
      }

      /* Cuando el input está enfocado o tiene contenido */
      &:focus ~ label,
      &:not(:placeholder-shown) ~ label {
        top: 0;
        transform: translateY(-50%) scale(0.9);
        background-color: var(--clr-dark);
        color: var(--clr-grey-4);
      }

      &:focus ~ label {
        color: var(--clr-grey-4);
      }
    }
  }

  .resources-group {
    display: flex;
    gap: 0.5rem;
    margin-top: 2rem;
    flex-wrap: wrap;
    justify-content: center;
  }

  .resource-link {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.5rem;
    border-radius: 0.5rem;
    background-color: var(--clr-dark);
    transition: all 0.3s ease-in-out;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
      border-color: var(--clr-grey-4);
      background-color: var(--clr-grey-9);
    }

    .rss-icon {
      width: 2.5rem;
      height: 2.5rem;
      object-fit: contain;
    }
  }

  @media (max-width: 768px) {
    .form-group {
      margin-bottom: 1rem;
    }

    .floating-input .input-text-field {
      padding: 0.875rem;
      font-size: 0.9rem;
    }

    .floating-input label {
      font-size: 0.9rem;
    }

    .resource-link {
      padding: 0.5rem;

      .rss-icon {
        width: 2rem;
        height: 2rem;
      }
    }
  }
`;

UserFormFields.propTypes = {
  editedRegistration: PropTypes.shape({
    username: PropTypes.string,
    oldUserId: PropTypes.string,
    email: PropTypes.string,
    aoe2ProfileId: PropTypes.string,
  }).isRequired,
  onInputChange: PropTypes.func.isRequired,
  AOE2_RESOURCES: PropTypes.arrayOf(AOE2_RESOURCES_SHAPE).isRequired,
};

export default UserFormFields;
