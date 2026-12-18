'use strict';

window.VyasaConstructionGameConfig = Object.freeze({
  missions: window.VyasaTwinsMissions,
  workshop: window.VyasaTwinsWorkshop,
  storageKey: 'vyasa:class7:twins:games',
  coverPrefix: 'twins-',
  evaluate(spec, workspace) {
    return spec.evaluate(workspace.state, workspace.model);
  }
});
