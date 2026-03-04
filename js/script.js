(function (global) {
  var dc = {};

  var dc = {};
  var homeHtmlUrl = "snippets/home-snippet.html";
  var allCategoriesUrl =
    "https://davids-restaurant.herokuapp.com/categories.json";
  var categoriesTitleHtml = "snippets/categories-title-snippet.html";
  var categoryHtml = "snippets/category-snippet.html";
  var menuItemsUrl =
    "https://davids-restaurant.herokuapp.com/menu_items.json?category=";

  // ===== Helpers =====
  function insertHtml(selector, html) {
    document.querySelector(selector).innerHTML = html;
  }

  function showLoading(selector) {
    insertHtml(selector, "<p class='loading'>Loading...</p>");
  }

  function insertProperty(string, propName, propValue) {
    var propToReplace = "{{" + propName + "}}";
    return string.replaceAll(propToReplace, propValue);
  }

  // ===== Random category short_name =====
  function getRandomCategoryShortName(categories) {
    var randomIndex = Math.floor(Math.random() * categories.length);
    return categories[randomIndex].short_name;
  }

  // ===== HOME (Specials = random category) =====
  function buildAndShowHomeHTML(categories) {
    $ajaxUtils.sendGetRequest(
      homeHtmlUrl,
      function (homeHtml) {
        var randomShortName = getRandomCategoryShortName(categories);

        // IMPORTANT: phải có nháy để onclick nhận string, ví dụ 'SP'
        var finalHtml = insertProperty(
          homeHtml,
          "randomCategoryShortName",
          "'" + randomShortName + "'",
        );

        insertHtml("#main-content", finalHtml);
      },
      false,
    );
  }

  dc.loadHome = function () {
    showLoading("#main-content");
    $ajaxUtils.sendGetRequest(
      allCategoriesUrl,
      function (categories) {
        buildAndShowHomeHTML(categories);
      },
      true,
    );
  };

  // ===== CATEGORIES =====
  dc.loadCategories = function () {
    showLoading("#main-content");

    $ajaxUtils.sendGetRequest(
      allCategoriesUrl,
      function (categories) {
        $ajaxUtils.sendGetRequest(
          categoriesTitleHtml,
          function (titleHtml) {
            $ajaxUtils.sendGetRequest(
              categoryHtml,
              function (catHtml) {
                var finalHtml = titleHtml + "<div class='row'>";
                for (var i = 0; i < categories.length; i++) {
                  var html = catHtml;
                  html = insertProperty(html, "name", categories[i].name);
                  html = insertProperty(
                    html,
                    "short_name",
                    categories[i].short_name,
                  );
                  finalHtml += html;
                }
                finalHtml += "</div>";
                insertHtml("#main-content", finalHtml);
              },
              false,
            );
          },
          false,
        );
      },
      true,
    );
  };

  // ===== MENU ITEMS for ONE CATEGORY =====
  dc.loadMenuItems = function (categoryShortName) {
    showLoading("#main-content");

    var url =
      "https://davids-restaurant.herokuapp.com/menu_items.json?category=" +
      categoryShortName;

    $ajaxUtils.sendGetRequest(
      url,
      function (data) {
        $ajaxUtils.sendGetRequest(
          menuItemsTitleHtml,
          function (titleHtml) {
            $ajaxUtils.sendGetRequest(
              menuItemHtml,
              function (itemHtml) {
                var finalTitle = titleHtml;
                finalTitle = insertProperty(
                  finalTitle,
                  "categoryName",
                  data.category.name,
                );
                finalTitle = insertProperty(
                  finalTitle,
                  "categorySpecialInstructions",
                  data.category.special_instructions || "",
                );

                var finalHtml = finalTitle + "<div class='row'>";
                for (var i = 0; i < data.menu_items.length; i++) {
                  var html = itemHtml;
                  html = insertProperty(html, "name", data.menu_items[i].name);
                  html = insertProperty(
                    html,
                    "short_name",
                    data.menu_items[i].short_name,
                  );
                  html = insertProperty(
                    html,
                    "description",
                    data.menu_items[i].description || "",
                  );
                  finalHtml += html;
                }
                finalHtml += "</div>";
                insertHtml("#main-content", finalHtml);
              },
              false,
            );
          },
          false,
        );
      },
      true,
    );
  };

  // ===== Navbar links for mobile demo =====
  document.addEventListener("DOMContentLoaded", function () {
    // brand click => home
    document.getElementById("brand").addEventListener("click", function (e) {
      e.preventDefault();
      dc.loadHome();
    });

    // optional quick links (xs)
    var map = {
      "nav-chicken": "CH",
      "nav-beef": "B",
      "nav-sushi": "SUSHI",
    };
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.addEventListener("click", function (e) {
          e.preventDefault();
          dc.loadMenuItems(map[id]);
          // close collapse after click
          $(".navbar-collapse").collapse("hide");
        });
      }
    });

    // initial load
    dc.loadHome();
  });

  global.$dc = dc;
})(window);
