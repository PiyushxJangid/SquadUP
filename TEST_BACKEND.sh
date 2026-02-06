#!/bin/bash

echo "Testing Backend API..."
echo ""

# Test health endpoint
echo "1. Testing health endpoint:"
curl -s http://localhost:5000/api/health | json_pp || curl -s http://localhost:5000/api/health
echo ""
echo ""

# Test registration
echo "2. Testing registration:"
REGISTER_RESPONSE=$(curl -s -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test'$(date +%s)'@test.com","password":"password123"}')

echo "$REGISTER_RESPONSE" | json_pp || echo "$REGISTER_RESPONSE"
echo ""

# Extract token if registration was successful
TOKEN=$(echo "$REGISTER_RESPONSE" | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo "Registration failed or user already exists. Trying login instead..."
  echo ""
  
  # Try login
  echo "3. Testing login:"
  LOGIN_RESPONSE=$(curl -s -X POST http://localhost:5000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@test.com","password":"password123"}')
  
  echo "$LOGIN_RESPONSE" | json_pp || echo "$LOGIN_RESPONSE"
  TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
else
  echo "Registration successful!"
  echo ""
fi

if [ ! -z "$TOKEN" ]; then
  echo "Token obtained: ${TOKEN:0:20}..."
  echo ""
  
  # Test protected endpoint
  echo "4. Testing protected endpoint (GET /api/auth/me):"
  curl -s -H "Authorization: Bearer $TOKEN" http://localhost:5000/api/auth/me | json_pp || curl -s -H "Authorization: Bearer $TOKEN" http://localhost:5000/api/auth/me
  echo ""
  echo ""
  
  # Test projects endpoint
  echo "5. Testing projects endpoint:"
  curl -s -H "Authorization: Bearer $TOKEN" http://localhost:5000/api/projects | json_pp || curl -s -H "Authorization: Bearer $TOKEN" http://localhost:5000/api/projects
  echo ""
else
  echo "Could not obtain token. Please check backend logs."
fi

echo ""
echo "Test complete!"

