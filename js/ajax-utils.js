(function (global) {
  var ajaxUtils = {};

  ajaxUtils.sendGetRequest = function (requestUrl, responseHandler, isJsonResponse) {
    var request = new XMLHttpRequest();
    request.onreadystatechange = function () {
      if (request.readyState === 4 && request.status === 200) {
        var response = request.responseText;
        if (isJsonResponse) response = JSON.parse(response);
        responseHandler(response);
      }
    };
    request.open("GET", requestUrl, true);
    request.send(null);
  };

  global.$ajaxUtils = ajaxUtils;
})(window);