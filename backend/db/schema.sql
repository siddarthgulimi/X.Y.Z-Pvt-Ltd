-- 1. Users Table (Handles Logins & Signups)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Enquiries Table (Links the problem to the specific user)
CREATE TABLE enquiries (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    problem_statement TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'Open',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Surveys Table (Triggered after an enquiry is resolved)
CREATE TABLE surveys (
    id SERIAL PRIMARY KEY,
    enquiry_id INTEGER REFERENCES enquiries(id) ON DELETE CASCADE,
    problem_clarified BOOLEAN NOT NULL,
    ux_rating INTEGER CHECK (ux_rating >= 1 AND ux_rating <= 5),
    additional_feedback TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Tools Analytics Table (Feeds the Obsidian-style node graph)
CREATE TABLE tools_analytics (
    id SERIAL PRIMARY KEY,
    tool_name VARCHAR(100) NOT NULL,
    usage_count INTEGER DEFAULT 0,
    category VARCHAR(50)
);