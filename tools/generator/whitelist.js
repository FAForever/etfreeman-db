export default {
  root: ['Id', 'Description', 'Categories', 'StrategicIconName', 'VeteranMassMult', 'VeteranHealingMult', 'VeteranMass', 'SplitDamage', 'Buffs', 'SizeZ', 'SizeY', 'CollisionOffsetY'],

  General: ['FactionName', 'Icon', 'UnitName'],

  Defense: ['Health', 'RegenRate', {
    Shield: ['ShieldMaxHealth', 'ShieldRegenRate', 'ShieldRegenStartTime',
             'ShieldRechargeTime', 'ShieldSize', 'ShieldSpillOverDamageMod',
             'PersonalShield', 'PersonalBubble']
  }],

  Economy: ['BuildCostMass', 'BuildCostEnergy', 'BuildTime', 'BuildRate',
            'ProductionPerSecondMass', 'ProductionPerSecondEnergy',
            'MaintenanceConsumptionPerSecondEnergy', 'StorageMass', 'StorageEnergy'],

  Intel: ['OmniRadius','VisionRadius', 'WaterVisionRadius', 'RadarRadius', 'SonarRadius',
          'RadarStealthFieldRadius', 'SonarStealthFieldRadius', 'ReactivateTime',
          'MaxVisionRadius', 'MinVisionRadius', 'RemoteViewingRadius',
          'VisionRadiusOnDeath', 'IntelDurationOnDeath'],

  Physics: ['MaxSpeed', 'TurnRate', 'BackUpDistance', 'MaxSpeedReverse', 'Elevation',
            'FuelUseTime', 'FuelRechargeRate', 'SniperModeSpeedMultiplier','WaterSpeedMultiplier','LandSpeedMultiplier','SubSpeedMultiplier', 'TransportSpeedReduction'],

  Air: ['MaxAirspeed', 'MinAirspeed', 'TurnSpeed', 'CombatTurnSpeed', 'StartTurnDistance', 'EnableVisionWhileFalling'],

  Display: ['Abilities'],

  Transport: ['AirClass', 'TransportClass', 'SlotsSmall', 'SlotsMedium',
              'SlotsLarge', 'Class1Capacity', 'Class2AttachSize', 'Class3AttachSize', 'CanFireFromTransport'],

  Wreckage: ['MassMult', 'HealthMult'],

  Enhancements: ['Name', 'Slot', 'RemoveEnhancements', 'Prerequisite',
                 'BuildCostMass', 'BuildCostEnergy', 'BuildTime', 'ShieldSpillOverDamageMod',
                 'NewMaxRadius', 'NewDamageRadiusMod', 'NewRateOfFire', 'MaintenanceConsumptionPerSecondEnergy',
                 'ProductionPerSecondMass', 'ProductionPerSecondEnergy', 'PersonalShield',
                 'NewHealth', 'NewRegenRate', 'NewOmniRadius', 'AdditionalDamage',
                 'NewDamageRadius', 'NewBuildRate', 'ShieldMaxHealth', 'ShieldRegenRate',
                 'ShieldSize', 'ShieldRechargeTime', 'ShieldRegenStartTime','Radius',
                 'RegenCeilingSCU','RegenCeilingT1','RegenCeilingT2','RegenCeilingT3',
                 'RegenCeilingT4','RegenFloor','RegenPerSecond','MaxHealthFactor'],
            
  Weapon: ['DisplayName', 'Label', 'WeaponCategory', 'DamageType', 'DummyWeapon',
           'TargetRestrictOnlyAllow', 'TargetRestrictDisallow', 'IgnoreIfDisabled',
           'FireOnDeath', 'ForceSingleFire', 'ManualFire', 'WeaponUnpackAnimation',
           'WeaponUnpackAnimationDuration', 'WeaponPackAnimationDuration', 'WeaponUnpackLocksMotion',
           'MaxRadius', 'MinRadius', 'Damage', 'DamageRadius', 'DamageToShields',
           'InitialDamage', 'NukeInnerRingRadius', 'NukeOuterRingRadius',
           'NukeInnerRingDamage', 'NukeOuterRingDamage', 'DoTDelayFirstPulse', 'DoTTime', 'DoTPulses',
           'MuzzleVelocity', 'BeamLifetime', 'BeamCollisionDelay', 'FireTargetLayerCapsTable',
           'FiringRandomness', 'FiringRandomnessWhileMoving', 'FiringTolerance',
           'TurretYawRange', 'MuzzleSalvoSize', 'MuzzleSalvoDelay',
           'MuzzleChargeDelay', 'RackFireTogether', 'RackSalvoSize', 'RackSalvoChargeTime',
           'RackSalvoReloadTime', 'RateOfFire', 'TractorDamage', 'TractorDamageInterval',
           'ProjectileId', 'DepthCharge', 'Buffs', 'EnergyRequired', 'EnergyDrainPerSecond', 'Overcharge',
           { RackBones: ['MuzzleBones'] }]
}
