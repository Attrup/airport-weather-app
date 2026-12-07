## Task 01 + Task 02

We are going to build a full stack weather app for fetching weather at airports for pilots.
You should never implement or change something unless I have given you direct approval for it.
I have created a demo .NET WebAPI project, xUnit test project and an angular frontend.
They still contain the sample demo creation code. Start by reading through them and present a plan to clean them such that we have a clean slate to work from

---

Lets start by focussing on the backend, here's the top level spec: 
It should have a REST WeatherController for front end requests with the GET endpoint AirportWeather which accepts a string containing the ICAO code for an airport which the weather is to be fetched for. 

This should be modeled by delegating the work for actually fetching the weather to a WeatherService, which in turn should rely on a WeatherApiClient. 
The WeatherApiClient should call an external endpoint to fetch weather data. 
For now, start by sketching a plan to scaffold for this. We'll then add functionality in each class one by one.

---

Lets start by implementing the Controller. 
It should take the incoming icao string and create a ICAO domain model, which validates the ICAO code in the constructor. 
Validation entails ensuring that the string is exactly 4 characters and that it contains only letters. Lets help the user by normalising to capital letters so we don't force that on the user, and trim start and end for spaces.
However if these criteria are not met an exception should be thrown, such that the controller can respond appropriately. 
First sketch a plan for this. This should generally include some unit tests in this case to verify the correctness of the ICAO validation logic


**Noteworthy follow Up:**

For the test project we should apply some more structure. Also 27 unit tests is too much for the implemented logic. Lets cut some of these quite redundant tests and only keep the truly meaningful ones. Focus on validating happy paths, edge cases and one or two bad inputs such as null and pure numbers. 
One important distinction to make. You should not test the logic based on how it is implemented, how it is implemented but rather based on the specification I give you.

---

Next lets focus on the WeatherApiClient. But before moving on with the implementation, we need to familiarise ourselves a bit with the actual API we'll be calling. I don't have a schema for the API so we can only determine the structure and contents by querying it. 

You can reach it here: https://api.foreflight.com/weather/report/{ICAO} with the header 'x-foreflight-odense' set to 'true'

We will be using the METAR weather conditions in "report" -> "conditions". Specifically we're interested in the following properties:

visibility,
temperature,
pressure,
wind conditions (speed and direction),
cloud layers

From my initial curl it seems that there are duplicate versions of some of the entries e.g. CloudLayers has a V2. Try and determine if there is any difference between the two in what is reported.

Call the endpoint with 30-50 different airports and to determine what the response looks like so we get a better understanding of how to model the response. Report your findings in a short and concise manner.

**Design follow up:**

To make it simpler determining what to extract from the response, lets determine what is going to be included in the AirportWeatherResponse. Multiple of the items in the list of interesting properties has multiple units provided. Lets group values by properties on the response and create records containing the different values. Also for data such as the pressure where it is provided what unit the value was reported in from the station, include this so we can display this in the front end. For CloudLayers lets use the V2 endpoint such that we get the CAVOK instead of empty. Please sketch a response model from this

**Design follow up 2:**
We need to determine how to handle missing values. While we haven't seen them in any of the requests we should not rely on this always being the case as we don't have the API spec. Lets use null for missing value, such that we don't have to resort to default values for our types, that might be misleading

---

Lets now implement the WeatherApiClient. It should call the external API using the URL and header I provided earlier.
For now lets just deserialise the conditions section, and the parts of that section needed by the AirportWeatherResponse.

We should not assume that this API is always available, so be prepared to catch erroneous responses and respond appropriately.
Note that we should differ between airport not found due to a unknown ICAO code and the service being unavailable.
Please create a plan for this impl

---

To handle all the exceptions we are now throwing, lets implement some middleware that processes these such that the controller itself can be kept slim and readable. Please propose a plan for a middleware setup that can catch and translate all our custom exceptions being thrown.
For this, convert all the custom exceptions to derive from the same base exception.

---

Lets go on to the front end. To not make it basic HTML and to simplify it we should use the Angular Material UI. I have added it to the front-end project.
The frontend should display a component with a text input for the user to enter an ICAO code that also applies some input validation, i.e. only 4 letters and ASCII letters only. We don't want to enforce capitalisation. We should also have a search button that in turn calls the service with the supplied Icao code.

Below this should be an area where the response is displayed. Initially it should display a suitable empty state component prompting the user to enter an ICAO code to fetch the current weather for an airport.

When the airport weather data is returned it should be displayed in a clear and easy to read manner, ideally following all the structure i.e. grouping of the AirportWeatherResponse. As there can be multiple cloud layer readings, the UI should support a potentially long list of these.

Null data should be displayed as N/A, (Create a pipe for this to easily apply in the HTML)

In case the Backend call returns anything but a 200 OK, a suitable error state should be displayed. If it is due to the airport not existing, this should be made clear to the user. AS is the case for invalid ICAO codes. Weather API errors should benefit from our good exception messages in the backend and prompt the user to try again later.

Also add a CORS proxy to call the localhost backend URL here in dev mode.

Structure wise lets create standalone components for each detail, such that it is separated and each component is kept concise and readable.
This should extend to the top where a weather-page should be the top level component, in turn containing a search component and display / error component etc.

Please sketch a plan for this

**Follow up (after some back and forth on the structure and naming):**

This looks good architecture wise.
Please split this plan up into suitable standalone chunks such that we can implement them one by
one and present a revised plan that implements this in stages

**Follow up:**
Instead of manually handling in-flight call cancellation and state modelling, please look in to the Angular Resource() and determine if that is not a good fit for this application to keep the logic simpler

**Follow up:**
Lets make the front end a bit more interesting by also including appropriate icons in each card. Also make their border blue to add some color. Finally center the search bar component

---
## Task 03

We now need to add a new feature, that displays Wind Components namely Headwind and Crosswind.
They have to be derived based on the wind direction which is already fetched as part of the "conditions" and the runway direction which is not.

Head- and crosswind can be computed using the following pseudo math:

delta = toRadians(wind_direction - runway_direction)
Headwind = Windspeed * Cos(delta)
Crosswind = Windspeed * Sin(delta)

As we don't have runway directions, use a fixed runway direction of 220 degrees for all queries. Make this a constant with a clear comment as to why that is this way.

In the backend this should be implemented by introducing a new METAR domain model. This model should be returned in place of the ConditionsDto from the WeatherApiClient, and accepted by the service. 

The calculations should live as public methods (one for headwind and one for crosswind) on the domain model, such that they can be easily called by the service when creating the AirportWeatherResponse, which in turn should be extended with a new public sealed record to support this.

In the front end, add a new card for showing the new data as well.
Display the results as "XXXkts Headwind" (or Tailwind) and "YYYkts from Left" (or Right) and not as pure numbers.
As they rely on nullable values they should follow the established logic of null meaning N/A

Sketch out an implementation plan for this including unit tests in both front and backend

---
## Task 04

Currently we have been focussing purely on the METAR part of the response. It does however also include the forecasts (TAF i believe it is called?) of the airport. This is located under "report" -> "forecast" in the response. 

From what I can tell it seems to contain some metadata as well as a list of "conditions". Please revisit the example API calls made earlier and check whether this holds, or if there is something else we should be aware of / take in to account. I recall the CloudLayers and CloudLayersV2 field differing, so pay special attention to that. 
Start by exploring that saved responses.

**Follow up:**
Since there are multiple conditions, is there a logical ordering or grouping to these?

**Implementation: (After having discussed a new domain model)**

Okay, lets turn to the implementation. This should follow the general structure we already have in place, but with some additions. The WeatherApiClient should now return an AirportReport domain model consisting of a Metar and Taf model internally. In turn a Taf domain model should be created as we discussed using the sub-model TafGroup to represent the Periods and Variations lists we agreed on.

The service Maintains its current functionality, but now also have to map Taf data into the AirportWeatherResponse, which should be broken down into Metar and Taf responses internally as well.

Currently we return 204 when no MEtar is in the report, we should stop doing that and the Metar should simply be omitted from the Response model as the forecast should still be retrievable standalone.

Front-end wise it should of course be extended with models to handle the change and the new data being provided by the backend. The Weather page should have a new section added below the current weather section showcasing the forecast as a timeline to give the most accurate representation as we discussed. Create a new component similar to Weather-Display for this, also consider renaming the weather-Display component to indicate that it is actually metar. If any of the sub-components in the weather-display can be re-used to display the Taf data they should be promoted and shared to reduce duplication.

Please set up a plan for this we can discuss and refine further if needed

---
## Task 05

Please implement a 2 second delay in the WeatherApiClient to simulate a slow API response. Create a plan for solving it in a way that ensures the unit tests are not affected by this simulation delay

**Implementation**

Now with the slow API response implemented we need to remove it to the extend that it is possible for users of the service. To achieve this I'm thinking we implement a TTL-LFU cache with an appropriate TTL of say 30 minutes as that seems to be a reasonable interval between which METAR's are published. 

The cache should store AirportWeatherResponse models as the value and Icao models as the key. It should b be handled by the WeatherService to minimise the amount of processing that is carried out on each request.

We need to make the cache available / shared for all users, so I'm thinking we create a singleton cache service that can be injected into each instance of the WeatherService to ensure the cache data outlives each request. Also this endpoint might see high traffic (e.g. concurrent users) so the cache implementation should support that.

Please create a plan for implementing this, start by focussing on creating a TTL-LFU cache and then on utilising it

---
## Task 06

Next we'll tackle some UX improvements. Currently a user can only get both METAR and TAF shown for an airport. To give users more options, a tab group should be added below the search bar, with the default tab being the current METAR + TAF being shown. Two more tabs should be added one showing just METAR and one showing just TAF.

All tabs should originate from the current weather-page such that they share one retrieved AirportWeatherResponse model, and thus don't have to re-fetch every time a tab is changed. The separate tab pages should account for that a response might only contain METAR or TAF. Do this by disabling a tab and provide a suitable tooltip when the response does not contain its model.

Please sketch out a plan for implementing this behaviour

---
## Task 07

We will now look into a QOL feature for the users. Functionality should be added such that a user is able to specify a time of arrival at the searched airport, then based on the forecast, the wind components at the arrival time should be computed. 
If any of the following criteria are met a warning should be displayed:

- Tailwind > 0
- Crosswind > 15
- Headwind > 50

We already have most of the math implemented on the Metar domain model, so it could be extracted into a service and reused for this. However that would require a lot of infrastructure to utilise, and as all the data is already available in the front end, this feature should be implemented entirely client side, as that should be simpler and not offload work to the backend when it could be easily done in the front end. 

As this will rely on the runway heading, and that is currently only provided in the Metar data, it should be extracted from the WindComponents model and placed directly on the AirportWeatherResponse alongside the icao, Metar and taf data such that this new feature can reuse that value.

UI wise I'd like a small component placed similarly to how chat windows work on most websites i.e. overlaying the page content along the bottom of the window. It should have a input field for arrival time and react to enter being pressed, as well as have a small check / search button, this could be an icon button. Apply some input validation to this field or use a dedicated time input if available.

Functionally it should compute the wind components at the entered arrival time based on the TAF and display that in the component, if any of the warning criteria are met the outline of the component should turn red (default to blue) and a warning text be displayed as well.

Based on the above specification, please sketch a plan for the implementation that we can refine

---
## Task 08

*Already handled - nothing done*

---
## Task 09

We're now working on a feature to categorise the weather conditions in both the METAR and TAF into one of the following three:

- Go
- Maybe
- No-Go

In order to make it simpler for users to determine if the weather is suitable for flying VFR.

We'll use the cloud layers and visibility to categorise the METAR and each group of the TAF Based on the following set of rules:

- Ignore all cloud layers that are not "Broken" or "Overcast". Few or scattered clouds are okay.
- Cloud level < 1000 ft = NO-GO
- Cloud level < 3000 ft = Maybe
- Otherwise Go

- Visibility < 1500 m = NO-GO
- Visibility < 5000 m = Maybe
- Otherwise GO.

Implementation wise I'm leaning towards implementing this in the backend and extending the MetarResponse and TafGroupResponse an enum categorising if the conditions they describe are Go, Maybe or No-Go. That will be more work thant simply implementing it the logic to compute this in the front end. But I'm not a fan of consumers have to process data from a backend call further in order to use it. Before we get in to any implementation, what is the pros and cons of both approaches?


**Implementation:**

Okay then, based on that I'm even more firm on my approach, menaing the backend should handle the computations.

Lets create a new enum called FlightCategory with the values Go, Maybe and NoGo. As the logic for determining the category will be needed across both internal domain models, it should be placed in a shared location, maybe even a service. Either way it must not be exclusive to either domain.

Otherwise we follow the initial approach with extending the Responses with a variable for this enum to propagate the data into the front end. 

Data wise we should only make decisions based on data we can actually interpret, meaning if either the cloud layers or the visibility is null, they should not contribute to the Go / NoGo decision. Instead the lowest denominator of the two rule sets should apply, i.e. if Visibility is Go and CloudLayers are Maybe, Maybe should "win".

In the frontend the data should simply be shown as a small chip (in a similar visual style as the ceiling for cloud layers) on each card where the data is available (Metar and Taf group). 
If null, no chip should be shown.
Color the chip appropriately for its meaning, i.e. green for Go, yellow for maybe and red for no-go. Add an appropriate icon to each of the three chip styles as well, e.g. checkmark for Go, exclamation mark for MAybe and Warning triangle for NoGo

Please sketch a plan for this