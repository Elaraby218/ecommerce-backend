const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJodHRwOi8vc2NoZW1hcy54bWxzb2FwLm9yZy93cy8yMDA1LzA1L2lkZW50aXR5L2NsYWltcy9uYW1lIjoibW4xIiwiaHR0cDovL3NjaGVtYXMueG1sc29hcC5vcmcvd3MvMjAwNS8wNS9pZGVudGl0eS9jbGFpbXMvbmFtZWlkZW50aWZpZXIiOiI1NGRmYjRmNS1lMDA3LTRlNTYtYTRlNy1kMDUzMThiOTVlM2YiLCJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL3dzLzIwMDgvMDYvaWRlbnRpdHkvY2xhaW1zL3JvbGUiOiJVc2VyIiwiZXhwIjoxNzY0MDg5MzY0LCJpc3MiOiJQaWxsU3BvdEFQSSIsImF1ZCI6Imh0dHBzOi8vcGlsbHNwb3QucnVuYXNwLm5ldCJ9.oZnxq8aaC6mwiSwV1EJqLtzqKvJ6xo7IIy26CgBLnqY";

function decode(t) {
  try {
      const payload = t.split('.')[1];
      const decoded = Buffer.from(payload, 'base64').toString();
      console.log('--- DECODED TOKEN PAYLOAD ---');
      console.log(JSON.stringify(JSON.parse(decoded), null, 2));
      console.log('-----------------------------');
  } catch(e) {
      console.error("Invalid Token Format");
  }
}

decode(token);
