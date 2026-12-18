const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const { requireRole } = require("./middleware/auth");

function responseRecorder() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test("requireRole rejects requests without a token", () => {
  const response = responseRecorder();
  let nextCalled = false;
  requireRole("admin")({ headers: {} }, response, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(response.statusCode, 401);
});

test("requireRole accepts a valid matching role", () => {
  process.env.JWT_SECRET = "test-secret";
  const token = jwt.sign({ role: "admin" }, process.env.JWT_SECRET);
  const request = { headers: { authorization: `Bearer ${token}` } };
  const response = responseRecorder();
  let nextCalled = false;

  requireRole("admin")(request, response, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(request.user.role, "admin");
});

test("requireRole supports multiple allowed roles for school dashboard", () => {
  process.env.JWT_SECRET = "test-secret";
  const schoolToken = jwt.sign({ role: "school" }, process.env.JWT_SECRET);
  const request = { headers: { authorization: `Bearer ${schoolToken}` } };
  const response = responseRecorder();
  let nextCalled = false;

  requireRole("school", "admin")(request, response, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(request.user.role, "school");
});

test("requireRole rejects farmer role on school/admin routes", () => {
  process.env.JWT_SECRET = "test-secret";
  const farmerToken = jwt.sign({ role: "farmer" }, process.env.JWT_SECRET);
  const request = { headers: { authorization: `Bearer ${farmerToken}` } };
  const response = responseRecorder();
  let nextCalled = false;

  requireRole("school", "admin")(request, response, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(response.statusCode, 403);
});
