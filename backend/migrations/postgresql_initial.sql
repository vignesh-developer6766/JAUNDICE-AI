BEGIN;

CREATE TABLE alembic_version (
    version_num VARCHAR(32) NOT NULL, 
    CONSTRAINT alembic_version_pkc PRIMARY KEY (version_num)
);

-- Running upgrade  -> 53dd74295891

CREATE TABLE countries (
    iso3 VARCHAR(3) NOT NULL, 
    name VARCHAR(150) NOT NULL, 
    PRIMARY KEY (iso3)
);

CREATE TABLE model_versions (
    version VARCHAR(40) NOT NULL, 
    artifact_reference VARCHAR(255) NOT NULL, 
    threshold FLOAT NOT NULL, 
    created_at TIMESTAMP WITH TIME ZONE NOT NULL, 
    PRIMARY KEY (version)
);

CREATE TABLE model_metrics (
    model_version VARCHAR(40) NOT NULL, 
    model_name VARCHAR(40) NOT NULL, 
    metric_name VARCHAR(40) NOT NULL, 
    split VARCHAR(30) NOT NULL, 
    value FLOAT NOT NULL, 
    PRIMARY KEY (model_version, model_name, metric_name, split), 
    FOREIGN KEY(model_version) REFERENCES model_versions (version)
);

CREATE TABLE mortality_statistics (
    id SERIAL NOT NULL, 
    country_iso3 VARCHAR(3) NOT NULL, 
    year INTEGER NOT NULL, 
    age_group VARCHAR(20) NOT NULL, 
    sex VARCHAR(20) NOT NULL, 
    cause_code INTEGER NOT NULL, 
    source VARCHAR(100) NOT NULL, 
    deaths FLOAT NOT NULL, 
    population FLOAT NOT NULL, 
    crude_rate FLOAT NOT NULL, 
    age_standardized_rate FLOAT, 
    PRIMARY KEY (id), 
    FOREIGN KEY(country_iso3) REFERENCES countries (iso3), 
    CONSTRAINT uq_mortality_slice UNIQUE (country_iso3, year, age_group, sex, cause_code, source)
);

CREATE TABLE predictions (
    id VARCHAR(36) NOT NULL, 
    model_version VARCHAR(40) NOT NULL, 
    created_at TIMESTAMP WITH TIME ZONE NOT NULL, 
    predicted_class VARCHAR(40) NOT NULL, 
    classification_probability FLOAT NOT NULL, 
    threshold FLOAT NOT NULL, 
    base_value FLOAT NOT NULL, 
    output_space VARCHAR(80) NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(model_version) REFERENCES model_versions (version)
);

CREATE TABLE prediction_explanations (
    id SERIAL NOT NULL, 
    prediction_id VARCHAR(36) NOT NULL, 
    feature VARCHAR(60) NOT NULL, 
    value FLOAT NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(prediction_id) REFERENCES predictions (id) ON DELETE CASCADE, 
    CONSTRAINT uq_prediction_feature UNIQUE (prediction_id, feature)
);

INSERT INTO alembic_version (version_num) VALUES ('53dd74295891') RETURNING alembic_version.version_num;

COMMIT;

